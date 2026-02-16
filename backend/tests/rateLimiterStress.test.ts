import { describe, it, expect } from 'vitest';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

describe('Rate Limiter Stress Test', () => {
  it('should handle 1000 concurrent requests with p99 < 500ms', async () => {
    const CONCURRENT = 1000;
    const responseTimes: number[] = [];

    const promises = Array.from({ length: CONCURRENT }, async () => {
      const start = Date.now();
      await fetch(`${BASE_URL}/api/videos?page=1&limit=1`);
      const elapsed = Date.now() - start;
      responseTimes.push(elapsed);
      return elapsed;
    });

    await Promise.all(promises);

    // Calculate statistics
    responseTimes.sort((a, b) => a - b);
    const avg = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const p50 = responseTimes[Math.floor(responseTimes.length * 0.5)];
    const p95 = responseTimes[Math.floor(responseTimes.length * 0.95)];
    const p99 = responseTimes[Math.floor(responseTimes.length * 0.99)];
    const max = responseTimes[responseTimes.length - 1];

    console.log(`\nStress Test Results (${CONCURRENT} requests):`);
    console.log(`  Avg: ${avg.toFixed(1)}ms`);
    console.log(`  p50: ${p50}ms`);
    console.log(`  p95: ${p95}ms`);
    console.log(`  p99: ${p99}ms`);
    console.log(`  Max: ${max}ms`);

    expect(p99).toBeLessThan(500);
  }, 60000);
});
