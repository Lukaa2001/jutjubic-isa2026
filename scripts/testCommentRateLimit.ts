/**
 * Test: Comment Rate Limit (3.6)
 * Sends 65 sequential comment POSTs
 * Verifies first 60 return 201 and last 5 return 429
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const VIDEO_ID = process.env.VIDEO_ID || '1';
const EMAIL = process.env.EMAIL || 'test@jutjubic.com';
const PASSWORD = process.env.PASSWORD || 'password123';
const TOTAL_COMMENTS = 65;

async function main() {
  console.log('Testing comment rate limiting...');
  console.log(`Target: ${TOTAL_COMMENTS} comments on video ${VIDEO_ID}`);

  // Login first
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });

  if (!loginRes.ok) {
    console.error('Login failed. Make sure the test user exists and is activated.');
    process.exit(1);
  }

  const { token } = await loginRes.json();
  console.log('Logged in successfully');

  let successCount = 0;
  let rateLimitedCount = 0;
  const results: { index: number; status: number }[] = [];

  for (let i = 0; i < TOTAL_COMMENTS; i++) {
    const res = await fetch(`${BASE_URL}/api/videos/${VIDEO_ID}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text: `Rate limit test comment #${i + 1}` }),
    });

    results.push({ index: i + 1, status: res.status });

    if (res.status === 201) {
      successCount++;
    } else if (res.status === 429) {
      rateLimitedCount++;
    }

    // Show progress
    if ((i + 1) % 10 === 0 || res.status === 429) {
      console.log(`  Comment ${i + 1}: ${res.status}`);
    }
  }

  console.log(`\nResults:`);
  console.log(`  Successful (201): ${successCount}`);
  console.log(`  Rate limited (429): ${rateLimitedCount}`);
  console.log(`  Expected: 60 success, 5 rate limited`);
  console.log(`  Rate limit working: ${successCount === 60 && rateLimitedCount === 5 ? 'YES ✅' : 'CHECK ⚠️'}`);

  // Find the transition point
  const firstRateLimit = results.find((r) => r.status === 429);
  if (firstRateLimit) {
    console.log(`  First rate limit at comment #${firstRateLimit.index}`);
  }
}

main().catch(console.error);
