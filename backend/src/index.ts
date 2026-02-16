import http from 'http';
import app from './app';
import { setupWebSocket } from './websocket';
import prisma from './config/database';

const PORT = parseInt(process.env.PORT || '3000', 10);

const server = http.createServer(app);

// Attach Socket.IO
setupWebSocket(server);

async function main() {
  // Test DB connection
  await prisma.$connect();
  console.log('Connected to PostgreSQL');

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API docs: http://localhost:${PORT}/api-docs`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down...');
  await prisma.$disconnect();
  server.close();
  process.exit(0);
});
