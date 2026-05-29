/**
 * Subscription Plans Configuration
 */

import { PlanDetails } from '@/types';

export const PLANS: PlanDetails[] = [
  {
    id: 'monthly',
    name: 'Premium',
    price: 149,
    currency: 'INR',
    period: 'month',
    features: [
      'Unlimited widget styles',
      'AI photo filters',
      'Priority delivery',
      'No ads',
      'Custom widget backgrounds',
      'Premium stickers',
    ],
  },
  {
    id: 'couple',
    name: 'Couple Pack',
    price: 249,
    currency: 'INR',
    period: 'month',
    popular: true,
    features: [
      'Everything in Premium',
      'Couple-exclusive widgets',
      'Relationship milestones',
      'Anniversary reminders',
      'Shared memory collage',
      'Couple AI filters',
      'Priority support',
    ],
  },
  {
    id: 'annual',
    name: 'Annual',
    price: 999,
    currency: 'INR',
    period: 'year',
    features: [
      'Everything in Premium',
      'Save 44%',
      'Early access to new features',
      'Exclusive seasonal themes',
      'Unlimited AI generations',
      'VIP badge',
    ],
  },
];

export const RAZORPAY_PLAN_IDS: Record<string, string> = {
  monthly: 'plan_monthly_149',
  couple: 'plan_couple_249',
  annual: 'plan_annual_999',
};
