import { Router, Response } from 'express';
import Stripe from 'stripe';
import { prisma, stripe } from '../index.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createSubscriptionSchema } from '@aijianli/shared';

const router = Router();

// Pricing configuration
const PRICING = {
  single: {
    amount: 999, // $9.99
    description: 'Single Resume Optimization',
  },
  unlimited: {
    amount: 1999, // $19.99
    description: 'Unlimited Optimizations (2 weeks)',
  },
};

// Create subscription / checkout session
router.post('/create', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const validation = createSubscriptionSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input',
          details: validation.error.errors,
        },
      });
    }

    const { plan, successUrl, cancelUrl } = validation.data;

    // Check for existing active subscription
    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        userId: req.userId,
        status: 'active',
      },
    });

    if (existingSubscription) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'ALREADY_EXISTS',
          message: 'You already have an active subscription',
        },
      });
    }

    // Get or create Stripe customer
    let customer: Stripe.Customer;
    const existingCustomer = await prisma.subscription.findFirst({
      where: { userId: req.userId },
      select: { stripeCustomerId: true },
    });

    if (existingCustomer?.stripeCustomerId) {
      customer = await stripe.customers.retrieve(existingCustomer.stripeCustomerId) as Stripe.Customer;
    } else {
      // Get user email
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { email: true, name: true },
      });

      customer = await stripe.customers.create({
        email: user?.email,
        name: user?.name || undefined,
        metadata: {
          userId: req.userId,
        },
      });
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: plan === 'single' ? 'payment' : 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: PRICING[plan].amount,
            product_data: {
              name: PRICING[plan].description,
            },
            ...(plan === 'unlimited' && {
              recurring: {
                interval: 'day',
                interval_count: 14,
              },
            }),
          },
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: req.userId,
        plan,
      },
    });

    res.json({
      success: true,
      data: {
        checkout_url: session.url,
        session_id: session.id,
      },
    });
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to create subscription',
      },
    });
  }
});

// Get subscription status
router.get('/status', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const subscription = await prisma.subscription.findFirst({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    console.error('Get subscription status error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get subscription status',
      },
    });
  }
});

// Cancel subscription
router.post('/cancel', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId: req.userId,
        status: 'active',
      },
    });

    if (!subscription?.stripeSubscriptionId) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'No active subscription found',
        },
      });
    }

    // Cancel in Stripe
    await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);

    // Update in database
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'canceled',
        canceledAt: new Date(),
      },
    });

    // Update user role
    await prisma.user.update({
      where: { id: req.userId },
      data: { role: 'free' },
    });

    res.json({
      success: true,
      data: {
        message: 'Subscription canceled successfully',
      },
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to cancel subscription',
      },
    });
  }
});

export default router;
