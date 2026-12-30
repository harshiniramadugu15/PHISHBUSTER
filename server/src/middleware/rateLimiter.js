import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * General API rate limiter across all /api routes.
 */
export const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP. Please slow down and try again shortly.',
    code: 'RATE_LIMITED',
  },
});

/**
 * Stricter rate limiter for AI-powered endpoints to protect Gemini API quota.
 */
export const aiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AI_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'AI analysis rate limit reached. Please wait a few minutes before scanning again.',
    code: 'AI_RATE_LIMITED',
  },
});
