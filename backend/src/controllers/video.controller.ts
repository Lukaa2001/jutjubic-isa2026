import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { VideoService } from '../services/video.service';
import { ViewCounterService } from '../services/viewCounter.service';
import { ApiError } from '../utils/apiError';

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});

export class VideoController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = querySchema.parse(req.query);
      const result = await VideoService.findAll(page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string);
      if (isNaN(id)) throw new ApiError(400, 'Invalid video ID');

      const video = await VideoService.findById(id);

      // Increment view count atomically
      const viewCount = await ViewCounterService.increment(id);

      res.json({ ...video, viewCount });
    } catch (error) {
      next(error);
    }
  }

  static async getThumbnail(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string);
      if (isNaN(id)) throw new ApiError(400, 'Invalid video ID');

      const { buffer, contentType } = await VideoService.getThumbnail(id);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      if (!files?.video?.[0] || !files?.thumbnail?.[0]) {
        throw new ApiError(400, 'Video and thumbnail files are required');
      }

      const tags = req.body.tags
        ? (typeof req.body.tags === 'string' ? JSON.parse(req.body.tags) : req.body.tags)
        : [];

      const video = await VideoService.create({
        title: req.body.title,
        description: req.body.description,
        tags,
        latitude: req.body.latitude ? parseFloat(req.body.latitude) : undefined,
        longitude: req.body.longitude ? parseFloat(req.body.longitude) : undefined,
        userId: req.user!.userId,
        videoFile: files.video[0],
        thumbnailFile: files.thumbnail[0],
      });

      res.status(201).json(video);
    } catch (error) {
      next(error);
    }
  }
}
