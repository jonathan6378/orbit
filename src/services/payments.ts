/**
 * Razorpay Payment Service
 * 
 * Subscription management with UPI, cards, wallets, netbanking
 */

import RazorpayCheckout from 'react-native-razorpay';
import { db } from './firebase';
import { PremiumPlan, Subscription } from '@/types';
import { RAZORPAY_PLAN_IDS } from '@/constants/plans';

const RAZORPAY_KEY = process.env.RAZORPAY_KEY_ID;

interface PaymentOptions {
  description: string;
  currency: string;
  amount: number;
  name: string;
  prefill: {
    email?: string;
    contact?: string;
    name?: string;
  };
  theme: {
    color: string;
  };
}

/**
 * Create subscription checkout
 */
export async function createSubscription(
  userId: string,
  plan: PremiumPlan,
  userEmail?: string,
  userName?: string
): Promise<{ success: boolean; subscriptionId?: string; error?: string }> {
  try {
    // Create subscription via Cloud Function
    const response = await fetch(`${process.env.API_BASE_URL}/createSubscription`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        planId: RAZORPAY_PLAN_IDS[plan],
      }),
    });

    const { subscriptionId } = await response.json();

    // Open Razorpay checkout
    const options = {
      key: RAZORPAY_KEY,
      subscription_id: subscriptionId,
      name: 'Orbit',
      description: getSubscriptionDescription(plan),
      prefill: {
        email: userEmail || '',
        name: userName || '',
      },
      theme: {
        color: '#1A1715',
      },
      modal: {
        confirm_close: true,
      },
    };

    const result = await RazorpayCheckout.open(options);

    // Verify payment on server
    await verifyPayment(userId, result.razorpay_payment_id, subscriptionId, plan);

    return { success: true, subscriptionId };
  } catch (error: any) {
    if (error.code === 'PAYMENT_CANCELLED') {
      return { success: false, error: 'Payment cancelled' };
    }
    return { success: false, error: error.message };
  }
}

/**
 * One-time payment (for testing or add-ons)
 */
export async function makePayment(
  amount: number,
  description: string,
  userEmail?: string
): Promise<{ success: boolean; paymentId?: string }> {
  try {
    const options: PaymentOptions = {
      description,
      currency: 'INR',
      amount: amount * 100, // Razorpay expects amount in paise
      name: 'Orbit',
      prefill: {
        email: userEmail || '',
      },
      theme: {
        color: '#1A1715',
      },
    };

    const result = await RazorpayCheckout.open(options);
    return { success: true, paymentId: result.razorpay_payment_id };
  } catch (error: any) {
    return { success: false };
  }
}

/**
 * Verify payment on server and activate subscription
 */
async function verifyPayment(
  userId: string,
  paymentId: string,
  subscriptionId: string,
  plan: PremiumPlan
): Promise<void> {
  const response = await fetch(`${process.env.API_BASE_URL}/verifyPayment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      paymentId,
      subscriptionId,
      plan,
    }),
  });

  if (!response.ok) {
    throw new Error('Payment verification failed');
  }

  // Update local user status
  await db.collection('users').doc(userId).update({
    isPremium: true,
    premiumPlan: plan,
  });
}

/**
 * Get user's active subscription
 */
export async function getActiveSubscription(
  userId: string
): Promise<Subscription | null> {
  const snapshot = await db
    .collection('subscriptions')
    .where('userId', '==', userId)
    .where('status', '==', 'active')
    .limit(1)
    .get();

  if (snapshot.empty) return null;
  return snapshot.docs[0].data() as Subscription;
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(userId: string): Promise<void> {
  const subscription = await getActiveSubscription(userId);
  if (!subscription) return;

  // Cancel via Cloud Function (talks to Razorpay API)
  await fetch(`${process.env.API_BASE_URL}/cancelSubscription`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      subscriptionId: subscription.razorpaySubscriptionId,
    }),
  });

  // Update local status
  await db.collection('subscriptions').doc(subscription.id).update({
    status: 'cancelled',
    autoRenew: false,
  });

  await db.collection('users').doc(userId).update({
    isPremium: false,
    premiumPlan: null,
  });
}

function getSubscriptionDescription(plan: PremiumPlan): string {
  switch (plan) {
    case 'monthly':
      return 'Orbit Premium - Monthly';
    case 'couple':
      return 'Orbit Couple Pack - Monthly';
    case 'annual':
      return 'Orbit Premium - Annual';
  }
}
