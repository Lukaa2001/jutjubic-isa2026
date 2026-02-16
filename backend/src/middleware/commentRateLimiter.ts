import { createRateLimiter } from './rateLimiter';

export const commentRateLimiter = createRateLimiter({
  keyPrefix: 'rl:comment',
  windowMs: 60 * 60 * 1000, // 1 hour
  maxHits: 60,
  keyExtractor: (req) => String(req.user?.userId || 'anonymous'),
});
