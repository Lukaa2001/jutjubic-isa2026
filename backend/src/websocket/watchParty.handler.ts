import { Server, Socket } from 'socket.io';

export function watchPartyHandler(io: Server, socket: Socket) {
  const user = (socket as any).user;

  // Time sync - client can request server time to calculate offset
  socket.on('time-sync', (callback: (serverTime: number) => void) => {
    if (typeof callback === 'function') {
      callback(Date.now());
    }
  });

  socket.on('join-room', (roomCode: string) => {
    socket.join(roomCode);
    socket.to(roomCode).emit('user-joined', {
      userId: user.userId,
      email: user.email,
    });
    console.log(`User ${user.userId} joined room ${roomCode}`);
  });

  socket.on('play-video', (data: { roomCode: string; videoId: number; videoTitle?: string }) => {
    const serverTime = Date.now();
    // Schedule video start 5 seconds from now to allow all clients to load
    const startAt = serverTime + 5000;
    io.to(data.roomCode).emit('play-video', {
      videoId: data.videoId,
      videoTitle: data.videoTitle,
      startedBy: user.userId,
      serverTime,
      startAt,
    });
    console.log(`User ${user.userId} played video ${data.videoId} in room ${data.roomCode}, startAt: ${startAt}`);
  });

  // Sync play/pause/seek during playback
  socket.on('sync-video', (data: { roomCode: string; action: 'play' | 'pause' | 'seek'; currentTime?: number }) => {
    const serverTime = Date.now();
    socket.to(data.roomCode).emit('sync-video', {
      action: data.action,
      currentTime: data.currentTime,
      serverTime,
      triggeredBy: user.userId,
    });
  });

  socket.on('leave-room', (roomCode: string) => {
    socket.leave(roomCode);
    socket.to(roomCode).emit('user-left', {
      userId: user.userId,
      email: user.email,
    });
    console.log(`User ${user.userId} left room ${roomCode}`);
  });

  socket.on('disconnecting', () => {
    for (const room of socket.rooms) {
      if (room !== socket.id) {
        socket.to(room).emit('user-left', {
          userId: user.userId,
          email: user.email,
        });
      }
    }
  });
}
