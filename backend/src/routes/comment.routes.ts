import { Router } from 'express';
import { CommentController } from '../controllers/comment.controller';
import { auth } from '../middleware/auth';
import { optionalAuth } from '../middleware/optionalAuth';
import { commentRateLimiter } from '../middleware/commentRateLimiter';

const router = Router({ mergeParams: true });

/**
 * @openapi
 * /api/videos/{videoId}/comments:
 *   get:
 *     tags: [Comments]
 *     summary: Get comments for a video (paginated, newest first)
 *     parameters:
 *       - in: path
 *         name: videoId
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
 *           default: 20
 *     responses:
 *       200:
 *         description: Paginated list of comments
 */
router.get('/', optionalAuth, CommentController.list);

/**
 * @openapi
 * /api/videos/{videoId}/comments:
 *   post:
 *     tags: [Comments]
 *     summary: Create a comment on a video
 *     description: Rate limited to 60 comments per hour per user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [text]
 *             properties:
 *               text:
 *                 type: string
 *                 maxLength: 1000
 *     responses:
 *       201:
 *         description: Comment created
 *       401:
 *         description: Not authenticated
 *       429:
 *         description: Rate limit exceeded
 */
router.post('/', auth, commentRateLimiter, CommentController.create);

export default router;
