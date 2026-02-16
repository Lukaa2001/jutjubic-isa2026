import redis from '../config/redis';

interface SlidingWindowResult {
  allowed: boolean;
  currentCount: number;
  limit: number;
  retryAfterMs: number;
}

export async function checkSlidingWindow(
  key: string,
  windowMs: number,
  maxHits: number
): Promise<SlidingWindowResult> {
  const now = Date.now();
  const currentWindow = Math.floor(now / windowMs);
  const previousWindow = currentWindow - 1;
  const elapsedInWindow = now - currentWindow * windowMs;
  const weight = 1 - elapsedInWindow / windowMs;

  const prevKey = `${key}:${previousWindow}`;
  const currKey = `${key}:${currentWindow}`;

  const pipeline = redis.pipeline();
  pipeline.get(prevKey);
  pipeline.incr(currKey);
  pipeline.pexpire(currKey, windowMs * 2);

  const results = await pipeline.exec();
  if (!results) {
    return { allowed: true, currentCount: 0, limit: maxHits, retryAfterMs: 0 };
  }

  const prevCount = parseInt((results[0][1] as string) || '0', 10);
  const currCount = (results[1][1] as number) || 0;

  const estimatedCount = Math.floor(prevCount * weight) + currCount;

  if (estimatedCount > maxHits) {
    // Decrement since we already incremented
    await redis.decr(currKey);
    const retryAfterMs = windowMs - elapsedInWindow;
    return { allowed: false, currentCount: estimatedCount, limit: maxHits, retryAfterMs };
  }

  return { allowed: true, currentCount: estimatedCount, limit: maxHits, retryAfterMs: 0 };
}
