const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const { getUncachableStripeClient, getStripePublishableKey } = require('../stripe/stripeClient');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5
});

// Simplified PLANS for a single Premium plan with different durations
const PREMIUM_INFO = {
  name: 'AfroConnect Premium',
  description: 'The ultimate dating experience with all features unlocked',
  features: [
    'Unlimited swipes',
    'See who likes you',
    'Unlimited rewinds',
    '10 Super Likes per day',
    '10 Boosts per month',
    'Advanced filters',
    'Read receipts',
    'Priority matching',
    'Incognito mode',
    'Status blocking',
    'Nonstop calls'
  ]
};

// Default prices for the single plan with different intervals
const DEFAULT_PRICES = [
  { id: 'price_daily', amount: 99, currency: 'usd', interval: 'day', name: 'Daily' },
  { id: 'price_weekly', amount: 299, currency: 'usd', interval: 'week', name: 'Weekly' },
  { id: 'price_monthly', amount: 999, currency: 'usd', interval: 'month', name: 'Monthly' },
  { id: 'price_yearly', amount: 4999, currency: 'usd', interval: 'year', name: 'Yearly' }
];

router.get('/plans', async (req, res) => {
  try {
    // Return a structured plans array for frontend compatibility
    const plans = [
      {
        id: 'premium_plan',
        name: PREMIUM_INFO.name,
        description: PREMIUM_INFO.description,
        planKey: 'platinum', // Mapping to premium color in frontend
        info: PREMIUM_INFO,
        prices: DEFAULT_PRICES
      }
    ];
    res.json({
      success: true,
      plans: plans
    });
  } catch (error) {
    console.error('Error fetching plans:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/status', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('premium dailySwipes dailySuperLikes');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({
      success: true,
      subscription: {
        isActive: user.premium?.isActive || false,
        expiresAt: user.premium?.expiresAt,
        features: user.premium?.isActive ? PREMIUM_INFO.features : []
      },
      usage: {
        swipesRemaining: user.premium?.isActive ? 999 : Math.max(0, 10 - (user.dailySwipes?.count || 0))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/create-checkout', protect, async (req, res) => {
  try {
    const { priceId } = req.body;
    const stripe = await getUncachableStripeClient();
    const user = await User.findById(req.user._id);

    const session = await stripe.checkout.sessions.create({
      customer: user.premium?.stripeCustomerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${process.env.EXPO_PUBLIC_API_URL || process.env.APP_URL}/payment-success`,
      cancel_url: `${process.env.EXPO_PUBLIC_API_URL || process.env.APP_URL}/payment-cancel`,
      metadata: { userId: user._id.toString() }
    });

    res.json({ success: true, url: session.url });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Checkout error' });
  }
});

module.exports = router;
