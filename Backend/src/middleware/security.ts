import rateLimit from 'express-rate-limit';

/**
 * Stricter rate limits on authentication endpoints to mitigate brute-force and OTP abuse.
 * Separate limiters allow tuning without affecting general API traffic.
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `${req.ip}:${req.body?.identifier || 'unknown'}`,
});

export const otpRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'OTP request limit exceeded. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const trackRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many tracking requests.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Registration limit exceeded.' },
  standardHeaders: true,
  legacyHeaders: false,
});
