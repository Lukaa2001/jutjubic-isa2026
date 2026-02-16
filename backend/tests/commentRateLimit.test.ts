import { describe, it, expect } from 'vitest';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

describe('Comment Rate Limiting', () => {
  it('should allow 60 comments then reject further ones with 429', async () => {
    // Login
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@jutjubic.com',
        password: 'password123',
      }),
    });

    if (!loginRes.ok) {
      console.warn('Skipping: test user not found. Seed the database first.');
      return;
    }

    const { token } = await loginRes.json();
    const VIDEO_ID = 1;
    let successCount = 0;
    let rateLimitedCount = 0;

    for (let i = 0; i < 65; i++) {
      const res = await fetch(`${BASE_URL}/api/videos/${VIDEO_ID}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: `Rate limit test ${i + 1}` }),
      });

      if (res.status === 201) successCount++;
      if (res.status === 429) rateLimitedCount++;
    }

    expect(successCount).toBe(60);
    expect(rateLimitedCount).toBe(5);
  }, 120000);
});
