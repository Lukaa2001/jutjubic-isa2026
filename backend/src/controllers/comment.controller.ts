import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { CommentService } from '../services/comment.service';
import { ApiError } from '../utils/apiError';

const createSchema = z.object({
  text: z.string().min(1, 'Comment text is required').max(1000),
});

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
});

export class CommentController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const videoId = parseInt(req.params.videoId as string);
      if (isNaN(videoId)) throw new ApiError(400, 'Invalid video ID');

      const { page, limit } = querySchema.parse(req.query);
      const result = await CommentService.findByVideoId(videoId, page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const videoId = parseInt(req.params.videoId as string);
      if (isNaN(videoId)) throw new ApiError(400, 'Invalid video ID');

      const { text } = createSchema.parse(req.body);
      const comment = await CommentService.create(videoId, req.user!.userId, text);
      res.status(201).json(comment);
    } catch (error) {
      next(error);
    }
  }
}
