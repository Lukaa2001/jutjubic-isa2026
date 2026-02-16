import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { UserService } from '../services/user.service';
import { ApiError } from '../utils/apiError';

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});

export class UserController {
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string);
      if (isNaN(id)) throw new ApiError(400, 'Invalid user ID');

      const user = await UserService.getProfile(id);
      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  static async getUserVideos(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string);
      if (isNaN(id)) throw new ApiError(400, 'Invalid user ID');

      const { page, limit } = querySchema.parse(req.query);
      const result = await UserService.getUserVideos(id, page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}
