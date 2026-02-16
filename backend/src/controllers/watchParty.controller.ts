import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import prisma from '../config/database';
import { ApiError } from '../utils/apiError';

export class WatchPartyController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const roomCode = crypto.randomBytes(4).toString('hex').toUpperCase();

      const party = await prisma.watchParty.create({
        data: {
          roomCode,
          creatorId: req.user!.userId,
          members: {
            create: {
              userId: req.user!.userId,
            },
          },
        },
        include: {
          creator: { select: { id: true, username: true } },
          members: {
            include: {
              user: { select: { id: true, username: true } },
            },
          },
        },
      });

      res.status(201).json(party);
    } catch (error) {
      next(error);
    }
  }

  static async getRoom(req: Request, res: Response, next: NextFunction) {
    try {
      const roomCode = req.params.roomCode as string;

      const party = await prisma.watchParty.findUnique({
        where: { roomCode },
        include: {
          creator: { select: { id: true, username: true } },
          members: {
            include: {
              user: { select: { id: true, username: true } },
            },
          },
        },
      });

      if (!party || !party.isActive) {
        throw new ApiError(404, 'Watch party not found or inactive');
      }

      res.json(party);
    } catch (error) {
      next(error);
    }
  }

  static async join(req: Request, res: Response, next: NextFunction) {
    try {
      const roomCode = req.params.roomCode as string;

      const party = await prisma.watchParty.findUnique({
        where: { roomCode },
      });

      if (!party || !party.isActive) {
        throw new ApiError(404, 'Watch party not found or inactive');
      }

      // Check if already a member
      const existing = await prisma.watchPartyMember.findUnique({
        where: {
          userId_watchPartyId: {
            userId: req.user!.userId,
            watchPartyId: party.id,
          },
        },
      });

      if (!existing) {
        await prisma.watchPartyMember.create({
          data: {
            userId: req.user!.userId,
            watchPartyId: party.id,
          },
        });
      }

      const updated = await prisma.watchParty.findUnique({
        where: { roomCode },
        include: {
          creator: { select: { id: true, username: true } },
          members: {
            include: {
              user: { select: { id: true, username: true } },
            },
          },
        },
      });

      res.json(updated);
    } catch (error) {
      next(error);
    }
  }

  static async close(req: Request, res: Response, next: NextFunction) {
    try {
      const roomCode = req.params.roomCode as string;

      const party = await prisma.watchParty.findUnique({
        where: { roomCode },
      });

      if (!party) {
        throw new ApiError(404, 'Watch party not found');
      }

      if (party.creatorId !== req.user!.userId) {
        throw new ApiError(403, 'Only the creator can close the watch party');
      }

      await prisma.watchParty.update({
        where: { roomCode },
        data: { isActive: false },
      });

      res.json({ message: 'Watch party closed' });
    } catch (error) {
      next(error);
    }
  }
}
