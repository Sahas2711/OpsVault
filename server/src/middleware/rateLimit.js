import { rateLimit } from 'express-rate-limit';
import { AppError } from '../shared/errors.js';

function limitHandler(req, res, next) {
  next(new AppError(429, 'RATE_LIMITED', 'Too many requests. Wait and retry.'));
}

/**
 * General API limiter and a stricter authentication limiter. Both use the
 * configured window. The auth ceiling is capped at 20 per window by default,
 * or lower when RATE_LIMIT_MAX is lower.
 */
export function createRateLimiters(config) {
  const general = rateLimit({
    windowMs: config.rateLimitWindowMs,
    limit: config.rateLimitMax,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: limitHandler,
  });

  const auth = rateLimit({
    windowMs: config.rateLimitWindowMs,
    limit: Math.min(config.rateLimitMax, 20),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: limitHandler,
  });

  return { general, auth };
}
