import { Request, Response, NextFunction } from 'express';
import { checkSlidingWindow } from '../utils/slidingWindowCounter';

interface RateLimiterOptions {
  keyPrefix: string;
  windowMs: number;
  maxHits: number;
  keyExtractor: (req: Request) => string;
}

export function createRateLimiter(options: RateLimiterOptions) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const key = `${options.keyPrefix}:${options.keyExtractor(req)}`;
    const result = await checkSlidingWindow(key, options.windowMs, options.maxHits);

    res.setHeader('X-RateLimit-Limit', result.limit);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, result.limit - result.currentCount));

    if (!result.allowed) {
      res.setHeader('Retry-After', Math.ceil(result.retryAfterMs / 1000));
      res.status(429).json({
        error: 'Too many requests',
        retryAfterMs: result.retryAfterMs,
      });
      return;
    }

    next();
  };
}
