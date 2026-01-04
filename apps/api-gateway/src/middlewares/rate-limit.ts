import rateLimit from 'express-rate-limit';
import { RateLimitError } from '@ecommerce/error-handler';
import { config } from '../config'; 

export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/gateway-health',
  handler: (_req, _res, next) => {
    
    next(
      new RateLimitError(
        Math.ceil(config.rateLimit.windowMs / 1000)
      )
    );
  },
});
