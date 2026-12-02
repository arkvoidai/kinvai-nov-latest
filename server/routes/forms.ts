import express, { Router } from 'express';
import { z } from 'zod';
import { createRateLimitMiddleware } from '../lib/rateLimit.ts';
import { getSupabaseAdmin } from '../services/supabaseAdmin.ts';

export const formsRouter = Router();

formsRouter.use(express.json({ limit: '32kb' }));

const NewsletterBodySchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address.')
    .max(254, 'Email address is too long.'),
  website: z.string().max(120).optional().default(''),
});

const newsletterLimiter = createRateLimitMiddleware({
  windowMs: 60_000,
  maxRequests: 5,
  keyPrefix: 'newsletter',
});

const contactLimiter = createRateLimitMiddleware({
  windowMs: 60_000,
  maxRequests: 5,
  keyPrefix: 'contact',
});

export function validateNewsletterPayload(input: unknown) {
  return NewsletterBodySchema.safeParse(input);
}

formsRouter.post('/newsletter', newsletterLimiter, async (req, res) => {
  const parsed = NewsletterBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Enter a valid email address.',
    });
    return;
  }

  if (parsed.data.website.trim().length > 0) {
    res.status(200).json({
      ok: true,
      duplicate: false,
      message: "You're on the list. Quiet notes when new tools ship.",
    });
    return;
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    res.status(503).json({
      error: "That didn't work. Try again, or write to heyarkvoid@gmail.com.",
    });
    return;
  }

  try {
    const { error } = await supabaseAdmin
      .from('newsletter_subscribers')
      .insert({ email: parsed.data.email });

    if (error) {
      if (error.code === '23505' || /duplicate key/i.test(error.message || '')) {
        res.status(200).json({
          ok: true,
          duplicate: true,
          message: "You're already subscribed.",
        });
        return;
      }

      res.status(500).json({
        error: "That didn't work. Try again, or write to heyarkvoid@gmail.com.",
      });
      return;
    }

    res.status(201).json({
      ok: true,
      duplicate: false,
      message: "You're on the list. Quiet notes when new tools ship.",
    });
  } catch {
    res.status(500).json({
      error: "That didn't work. Try again, or write to heyarkvoid@gmail.com.",
    });
  }
});

formsRouter.post('/contact', contactLimiter, (_req, res) => {
  res.status(501).json({
    error: 'Contact submission endpoint is scheduled for the support wiring phase.',
  });
});
