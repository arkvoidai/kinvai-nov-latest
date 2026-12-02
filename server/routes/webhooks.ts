import express, { Router } from 'express';
import { createRateLimitMiddleware } from '../lib/rateLimit.ts';

export const webhooksRouter = Router();

const webhookLimiter = createRateLimitMiddleware({
  windowMs: 60_000,
  maxRequests: 60,
  keyPrefix: 'webhook',
});

// Preserve raw body strictly for webhook signature verification (Razorpay / PayPal)
webhooksRouter.use(express.raw({ type: '*/*', limit: '1mb' }));

webhooksRouter.post('/razorpay', webhookLimiter, (_req, res) => {
  res.status(501).json({ error: 'Razorpay webhook handler not yet activated.' });
});

webhooksRouter.post('/paypal', webhookLimiter, (_req, res) => {
  res.status(501).json({ error: 'PayPal webhook handler not yet activated.' });
});
