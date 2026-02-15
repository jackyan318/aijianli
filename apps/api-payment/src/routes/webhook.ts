import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { prisma, stripe } from '../index.js';

const router = Router();

// Webhook endpoint - needs raw body
router.post('/', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send('Webhook Error');
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// Handler functions
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const plan = session.metadata?.plan as 'single' | 'unlimited';

  if (!userId) {
    console.error('No userId in session metadata');
    return;
  }

  const customer = await stripe.customers.retrieve(session.customer as string) as Stripe.Customer;
  const customerId = customer.id;

  // Create subscription record
  const subscriptionData: any = {
    userId,
    stripeCustomerId: customerId,
    plan,
    status: 'active',
    amount: session.amount_total! / 100,
    currency: session.currency || 'usd',
  };

  if (plan === 'unlimited' && session.subscription) {
    const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription as string);
    subscriptionData.stripeSubscriptionId = stripeSubscription.id;
    subscriptionData.currentPeriodStart = new Date(stripeSubscription.current_period_start * 1000);
    subscriptionData.currentPeriodEnd = new Date(stripeSubscription.current_period_end * 1000);
  } else {
    // Single payment - valid for 1 use
    subscriptionData.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  }

  await prisma.subscription.create({
    data: subscriptionData,
  });

  // Update user role
  await prisma.user.update({
    where: { id: userId },
    data: { role: 'premium' },
  });

  // Send confirmation email
  // TODO: Implement email sending with Resend
  console.log(`Subscription created for user ${userId}, plan: ${plan}`);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;

  if (!userId) return;

  await prisma.subscription.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    },
  });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;

  if (!userId) return;

  await prisma.subscription.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: 'canceled',
      canceledAt: new Date(),
    },
  });

  // Update user role
  await prisma.user.update({
    where: { id: userId },
    data: { role: 'free' },
  });
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return;

  await prisma.subscription.updateMany({
    where: { stripeSubscriptionId: invoice.subscription as string },
    data: { status: 'active' },
  });
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return;

  await prisma.subscription.updateMany({
    where: { stripeSubscriptionId: invoice.subscription as string },
    data: { status: 'past_due' },
  });
}

// Import express for raw body parsing
import express from 'express';

export default router;
