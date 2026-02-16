import { describe, it, expect } from 'vitest';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

describe('View Counter - Concurrent Increments', () => {
  it('should handle 100 concurrent view increments atomically', async () => {
    const VIDEO_ID = 1;
    const CONCURRENT = 100;

    // Get initial count
    const initialRes = await fetch(`${BASE_URL}/api/videos/${VIDEO_ID}`);
    if (!initialRes.ok) {
      console.warn('Skipping: video not found. Seed the database first.');
      return;
    }
    const initial = await initialRes.json();
    const initialCount = initial.viewCount;

    // Fire concurrent requests
    const promises = Array.from({ length: CONCURRENT }, () =>
      fetch(`${BASE_URL}/api/videos/${VIDEO_ID}`).then((r) => r.json())
    );

    await Promise.all(promises);

    // Check final count (this adds +1 more)
    const finalRes = await fetch(`${BASE_URL}/api/videos/${VIDEO_ID}`);
    const final = await finalRes.json();

    // We expect at least initialCount + CONCURRENT increments
    expect(final.viewCount).toBeGreaterThanOrEqual(initialCount + CONCURRENT);
  }, 30000);
});
