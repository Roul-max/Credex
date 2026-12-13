import rateLimit from 'express-rate-limit';

// AI intake: 10 requests per IP per hour
export const intakeRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI intake requests. Try again in an hour.', fallback: true },
});

// Lead capture: 5 submissions per IP per hour
export const leadRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this IP. Try again later.' },
});

// Report compute: 30 per IP per hour
export const reportRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many report requests. Try again later.' },
});
