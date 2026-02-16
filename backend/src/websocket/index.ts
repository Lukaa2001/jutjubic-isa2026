import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { socketAuth } from './auth';
import { watchPartyHandler } from './watchParty.handler';

export function setupWebSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.use(socketAuth);

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${(socket as any).user?.userId}`);
    watchPartyHandler(io, socket);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${(socket as any).user?.userId}`);
    });
  });

  return io;
}
