import prisma from '../config/database';

export class ViewCounterService {
  static async increment(videoId: number): Promise<number> {
    // Atomic increment using raw SQL to avoid read-modify-write race condition
    const result = await prisma.$queryRaw<{ view_count: number }[]>`
      UPDATE videos SET view_count = view_count + 1 WHERE id = ${videoId} RETURNING view_count
    `;

    if (result.length === 0) {
      return 0;
    }

    return result[0].view_count;
  }
}
