import prisma from '../config/database';
import { CacheService } from './cache.service';
import { ApiError } from '../utils/apiError';

export class CommentService {
  static async create(videoId: number, userId: number, text: string) {
    // Verify video exists
    const video = await prisma.video.findUnique({ where: { id: videoId } });
    if (!video) {
      throw new ApiError(404, 'Video not found');
    }

    const comment = await prisma.comment.create({
      data: {
        text,
        userId,
        videoId,
      },
      include: {
        user: {
          select: { id: true, username: true },
        },
      },
    });

    // Invalidate comment cache for this video
    await CacheService.delPattern(`comments:${videoId}:*`);

    return comment;
  }

  static async findByVideoId(videoId: number, page: number = 1, limit: number = 20) {
    const cacheKey = `comments:${videoId}:page:${page}:limit:${limit}`;

    // Try cache
    const cached = await CacheService.get<any>(cacheKey);
    if (cached) return cached;

    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { videoId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, username: true },
          },
        },
      }),
      prisma.comment.count({ where: { videoId } }),
    ]);

    const result = {
      comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    // Cache for 5 minutes
    await CacheService.set(cacheKey, result, 5 * 60);

    return result;
  }
}
