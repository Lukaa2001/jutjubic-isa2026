import { describe, it, expect } from 'vitest';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

describe('Login Rate Limiting', () => {
  it('should allow 5 login attempts then reject with 429', async () => {
    const TOTAL_ATTEMPTS = 8;
    let processedCount = 0;
    let rateLimitedCount = 0;

    for (let i = 0; i < TOTAL_ATTEMPTS; i++) {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ratelimit-test@example.com',
          password: 'wrongpassword',
        }),
      });

      if (res.status === 429) {
        rateLimitedCount++;
      } else {
        processedCount++;
      }
    }

    // First 5 should be processed (may return 401), last 3 should be 429
    expect(processedCount).toBe(5);
    expect(rateLimitedCount).toBe(3);
  }, 30000);
});
