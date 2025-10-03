import { Request, Response, NextFunction } from 'express';
import { incrementRateLimit } from '../services/redis-service.js';
import { ApiError } from '../utils/api-error.js';
import { logger } from '../utils/logger.js';

export const createRateLimiter = (
  prefix: string,
  maxRequests: number,
  windowMs: number,
  message = 'Too many requests, please try again later'
) => {
  const windowSeconds = Math.ceil(windowMs / 1000);
  
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Use IP address as identifier
      const identifier = req.ip || 'unknown';
      const key = `${prefix}:${identifier}`;
      
      // Increment counter in Redis
      const count = await incrementRateLimit(key, windowSeconds);
      
      // Set headers
      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - count).toString());
      
      // Check if limit exceeded
      if (count > maxRequests) {
        return next(new ApiError(message, 429));
      }
      
      next();
    } catch (error) {
      // If Redis is down, allow the request but log the error
      logger.error('Rate limiter error:', error);
      next();
    }
  };
};

// Specific rate limiters
export const loginRateLimiter = createRateLimiter(
  'rate:login',
  5,
  60 * 1000, // 1 minute
  'Too many login attempts, please try again later'
);

export const apiRateLimiter = createRateLimiter(
  'rate:api',
  100,
  60 * 1000, // 1 minute
  'Too many requests, please try again later'
);
