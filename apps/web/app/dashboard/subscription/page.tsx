'use client';

import { useState, useEffect } from 'react';
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from '@aijianli/ui';
import type { Subscription } from '@aijianli/shared';

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const response = await fetch('/api/payment/subscription/status');
      const data = await response.json();
      setSubscription(data.data);
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscribe = async (plan: 'single' | 'unlimited') => {
    try {
      const response = await fetch('/api/payment/subscription/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          successUrl: `${window.location.origin}/dashboard/subscription?success=true`,
          cancelUrl: `${window.location.origin}/dashboard/subscription?canceled=true`,
        }),
      });

      const data = await response.json();

      if (data.data?.checkout_url) {
        window.location.href = data.data.checkout_url;
      }
    } catch (error) {
      console.error('Failed to create subscription:', error);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;

    try {
      await fetch('/api/payment/subscription/cancel', { method: 'POST' });
      fetchSubscription();
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
      active: 'success',
      canceled: 'error',
      expired: 'error',
      past_due: 'warning',
    };
    return variants[status] || 'default';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Subscription</h1>
        <p className="text-gray-600 mt-1">Manage your subscription plan</p>
      </div>

      {/* Current Subscription */}
      {subscription ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Current Plan</CardTitle>
              <Badge variant={getStatusBadgeVariant(subscription.status)}>
                {subscription.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Plan</span>
                <span className="font-medium capitalize">{subscription.plan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount</span>
                <span className="font-medium">
                  ${(subscription.amount / 100).toFixed(2)} {subscription.currency.toUpperCase()}
                </span>
              </div>
              {subscription.currentPeriodEnd && (
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    {subscription.status === 'canceled' ? 'Expires' : 'Renews'}
                  </span>
                  <span className="font-medium">
                    {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                  </span>
                </div>
              )}
              {subscription.status === 'active' && (
                <Button variant="danger" onClick={handleCancel} className="mt-4">
                  Cancel Subscription
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Choose a Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Single Plan */}
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">Single Optimization</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">$9.99</span>
                  <span className="text-gray-500">/one-time</span>
                </div>
                <ul className="space-y-2 mb-6 text-sm text-gray-600">
                  <li>One resume optimization</li>
                  <li>AI-powered suggestions</li>
                  <li>PDF download</li>
                </ul>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => handleSubscribe('single')}
                >
                  Get Started
                </Button>
              </div>

              {/* Unlimited Plan */}
              <div className="border-2 border-blue-600 rounded-lg p-6 relative">
                <span className="absolute top-0 right-0 bg-blue-600 text-white text-xs px-2 py-1 rounded-bl">
                  Best Value
                </span>
                <h3 className="text-lg font-semibold mb-2">Unlimited</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">$19.99</span>
                  <span className="text-gray-500">/2 weeks</span>
                </div>
                <ul className="space-y-2 mb-6 text-sm text-gray-600">
                  <li>Unlimited optimizations</li>
                  <li>All AI features</li>
                  <li>Multiple templates</li>
                  <li>Version history</li>
                </ul>
                <Button className="w-full" onClick={() => handleSubscribe('unlimited')}>
                  Get Started
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
