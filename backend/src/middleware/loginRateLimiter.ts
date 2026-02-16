import { createRateLimiter } from './rateLimiter';

export const loginRateLimiter = createRateLimiter({
  keyPrefix: 'rl:login',
  windowMs: 60 * 1000, // 1 minute
  maxHits: 5,
  keyExtractor: (req) => req.ip || req.socket.remoteAddress || 'unknown',
});
