import { Router } from 'express';
import { VideoController } from '../controllers/video.controller';
import { auth } from '../middleware/auth';
import { optionalAuth } from '../middleware/optionalAuth';
import { upload } from '../middleware/upload';

const router = Router();

/**
 * @openapi
 * /api/videos:
 *   get:
 *     tags: [Videos]
 *     summary: List all videos (paginated, newest first)
 *     parameters:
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
 *         description: Paginated list of videos
 */
router.get('/', optionalAuth, VideoController.list);

/**
 * @openapi
 * /api/videos/{id}:
 *   get:
 *     tags: [Videos]
 *     summary: Get video by ID (increments view count)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Video details with updated view count
 *       404:
 *         description: Video not found
 */
router.get('/:id', optionalAuth, VideoController.getById);

/**
 * @openapi
 * /api/videos/{id}/thumbnail:
 *   get:
 *     tags: [Videos]
 *     summary: Get video thumbnail (cached in Redis)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Thumbnail image
 *         content:
 *           image/jpeg:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Video or thumbnail not found
 */
router.get('/:id/thumbnail', VideoController.getThumbnail);

/**
 * @openapi
 * /api/videos:
 *   post:
 *     tags: [Videos]
 *     summary: Upload a new video
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, description, video, thumbnail]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               tags:
 *                 type: string
 *                 description: JSON array of tags
 *               video:
 *                 type: string
 *                 format: binary
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *     responses:
 *       201:
 *         description: Video uploaded successfully
 *       400:
 *         description: Missing files or invalid data
 *       401:
 *         description: Not authenticated
 */
router.post(
  '/',
  auth,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  VideoController.create
);

export default router;
