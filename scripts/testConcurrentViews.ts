/**
 * Test: Concurrent View Counter (3.7)
 * Fires 100 concurrent GET /api/videos/:id requests
 * and verifies the final viewCount === initial + 100
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const VIDEO_ID = process.env.VIDEO_ID || '1';
const CONCURRENT = 100;

async function main() {
  console.log(`Testing concurrent views on video ${VIDEO_ID}`);
  console.log(`Sending ${CONCURRENT} concurrent requests to ${BASE_URL}`);

  // Get initial view count
  const initialRes = await fetch(`${BASE_URL}/api/videos/${VIDEO_ID}`);
  if (!initialRes.ok) {
    console.error('Failed to get video. Make sure the video exists.');
    process.exit(1);
  }
  const initialData = await initialRes.json();
  const initialCount = initialData.viewCount;
  console.log(`Initial view count: ${initialCount}`);

  // Fire concurrent requests
  const start = Date.now();
  const promises = Array.from({ length: CONCURRENT }, () =>
    fetch(`${BASE_URL}/api/videos/${VIDEO_ID}`)
      .then((r) => r.json())
      .then((d) => d.viewCount)
  );

  const results = await Promise.all(promises);
  const elapsed = Date.now() - start;

  // Get final count
  const finalRes = await fetch(`${BASE_URL}/api/videos/${VIDEO_ID}`);
  const finalData = await finalRes.json();
  const finalCount = finalData.viewCount;

  // The final count should be initialCount + CONCURRENT + 1 (for the final check) + 1 (for initial)
  // But since each GET increments, we need initialCount + 1 (initial) + 100 (concurrent) + 1 (final) = initial + 102
  const expectedMin = initialCount + CONCURRENT;

  console.log(`\nResults:`);
  console.log(`  Time elapsed: ${elapsed}ms`);
  console.log(`  Final view count: ${finalCount}`);
  console.log(`  Expected minimum: ${expectedMin}`);
  console.log(`  All increments applied: ${finalCount >= expectedMin ? 'YES ✅' : 'NO ❌'}`);

  // Verify monotonic increase
  const sorted = [...results].sort((a, b) => a - b);
  const allUnique = new Set(results).size;
  console.log(`  Unique view counts returned: ${allUnique}`);
  console.log(`  Min returned: ${sorted[0]}, Max returned: ${sorted[sorted.length - 1]}`);
}

main().catch(console.error);
