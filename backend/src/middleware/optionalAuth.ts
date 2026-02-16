import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  req.user = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const payload = verifyToken(token);
      req.user = payload;
    } catch {
      // Invalid token - continue as unauthenticated
    }
  }
  next();
}
