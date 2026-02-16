import path from 'path';
import fs from 'fs/promises';
import prisma from '../config/database';
import { CacheService } from './cache.service';
import { ApiError } from '../utils/apiError';

const UPLOADS_DIR = path.join(__dirname, '../../uploads');

interface CreateVideoInput {
  title: string;
  description: string;
  tags: string[];
  latitude?: number;
  longitude?: number;
  userId: number;
  videoFile: Express.Multer.File;
  thumbnailFile: Express.Multer.File;
}

export class VideoService {
  static async create(input: CreateVideoInput) {
    const videoFilename = input.videoFile.filename;
    const thumbnailFilename = input.thumbnailFile.filename;

    const videoFinalPath = path.join(UPLOADS_DIR, 'videos', videoFilename);
    const thumbnailFinalPath = path.join(UPLOADS_DIR, 'thumbnails', thumbnailFilename);

    try {
      // Move files from tmp to final locations
      await fs.rename(input.videoFile.path, videoFinalPath);
      await fs.rename(input.thumbnailFile.path, thumbnailFinalPath);

      // Create DB record in transaction
      const video = await prisma.$transaction(
        async (tx) => {
          return tx.video.create({
            data: {
              title: input.title,
              description: input.description,
              tags: input.tags,
              videoPath: `videos/${videoFilename}`,
              thumbnailPath: `thumbnails/${thumbnailFilename}`,
              latitude: input.latitude,
              longitude: input.longitude,
              userId: input.userId,
            },
            include: {
              user: {
                select: { id: true, username: true },
              },
            },
          });
        },
        { timeout: 30000 }
      );

      // Cache thumbnail
      try {
        const thumbBuffer = await fs.readFile(thumbnailFinalPath);
        await CacheService.setBuffer(`thumb:${video.id}`, thumbBuffer, 24 * 60 * 60);
      } catch {
        // Non-critical: thumbnail cache miss is fine
      }

      return video;
    } catch (error) {
      // Rollback: clean up moved files
      await fs.unlink(videoFinalPath).catch(() => {});
      await fs.unlink(thumbnailFinalPath).catch(() => {});
      // Also clean tmp files in case rename failed
      await fs.unlink(input.videoFile.path).catch(() => {});
      await fs.unlink(input.thumbnailFile.path).catch(() => {});
      throw error;
    }
  }

  static async findAll(page: number = 1, limit: number = 12) {
    const skip = (page - 1) * limit;

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, username: true },
          },
        },
      }),
      prisma.video.count(),
    ]);

    return {
      videos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async findById(id: number) {
    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, username: true, firstName: true, lastName: true },
        },
      },
    });

    if (!video) {
      throw new ApiError(404, 'Video not found');
    }

    return video;
  }

  static async getThumbnail(id: number): Promise<{ buffer: Buffer; contentType: string }> {
    // Try cache first
    const cached = await CacheService.getBuffer(`thumb:${id}`);
    if (cached) {
      return { buffer: cached, contentType: 'image/jpeg' };
    }

    // Fallback to disk
    const video = await prisma.video.findUnique({
      where: { id },
      select: { thumbnailPath: true },
    });

    if (!video) {
      throw new ApiError(404, 'Video not found');
    }

    const filePath = path.join(UPLOADS_DIR, video.thumbnailPath);
    try {
      const buffer = await fs.readFile(filePath);
      // Cache for next time
      await CacheService.setBuffer(`thumb:${id}`, buffer, 24 * 60 * 60);

      const ext = path.extname(video.thumbnailPath).toLowerCase();
      const contentTypes: Record<string, string> = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
      };

      return { buffer, contentType: contentTypes[ext] || 'image/jpeg' };
    } catch {
      throw new ApiError(404, 'Thumbnail not found');
    }
  }
}
