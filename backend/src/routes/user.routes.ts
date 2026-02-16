import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { optionalAuth } from '../middleware/optionalAuth';

const router = Router();

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get user public profile
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User profile
 *       404:
 *         description: User not found
 */
router.get('/:id', optionalAuth, UserController.getProfile);

/**
 * @openapi
 * /api/users/{id}/videos:
 *   get:
 *     tags: [Users]
 *     summary: Get videos by a user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *     responses:
 *       200:
 *         description: Paginated list of user's videos
 */
router.get('/:id/videos', optionalAuth, UserController.getUserVideos);

export default router;
