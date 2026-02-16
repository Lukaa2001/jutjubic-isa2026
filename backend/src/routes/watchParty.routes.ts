import { Router } from 'express';
import { WatchPartyController } from '../controllers/watchParty.controller';
import { auth } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /api/watch-party:
 *   post:
 *     tags: [Watch Party]
 *     summary: Create a new watch party room
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Watch party created with room code
 *       401:
 *         description: Not authenticated
 */
router.post('/', auth, WatchPartyController.create);

/**
 * @openapi
 * /api/watch-party/{roomCode}:
 *   get:
 *     tags: [Watch Party]
 *     summary: Get watch party room info
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Room info with members
 *       404:
 *         description: Room not found
 */
router.get('/:roomCode', auth, WatchPartyController.getRoom);

/**
 * @openapi
 * /api/watch-party/{roomCode}/join:
 *   post:
 *     tags: [Watch Party]
 *     summary: Join a watch party room
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Joined the room
 *       404:
 *         description: Room not found
 */
router.post('/:roomCode/join', auth, WatchPartyController.join);

/**
 * @openapi
 * /api/watch-party/{roomCode}:
 *   delete:
 *     tags: [Watch Party]
 *     summary: Close a watch party (creator only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Watch party closed
 *       403:
 *         description: Not the creator
 */
router.delete('/:roomCode', auth, WatchPartyController.close);

export default router;
