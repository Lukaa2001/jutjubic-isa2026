import { Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';

export function socketAuth(socket: Socket, next: (err?: Error) => void) {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }

  try {
    const payload = verifyToken(token);
    (socket as any).user = payload;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
}
