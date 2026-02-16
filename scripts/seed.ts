import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create test users
  const passwordHash = await bcrypt.hash('password123', 12);

  const user1 = await prisma.user.upsert({
    where: { email: 'test@jutjubic.com' },
    update: {},
    create: {
      email: 'test@jutjubic.com',
      username: 'testuser',
      passwordHash,
      firstName: 'Test',
      lastName: 'Korisnik',
      address: 'Zagreb, Hrvatska',
      isActive: true,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'demo@jutjubic.com' },
    update: {},
    create: {
      email: 'demo@jutjubic.com',
      username: 'demouser',
      passwordHash,
      firstName: 'Demo',
      lastName: 'Korisnik',
      address: 'Split, Hrvatska',
      isActive: true,
    },
  });

  console.log('Created users:', user1.username, user2.username);

  // Create test videos
  for (let i = 1; i <= 5; i++) {
    await prisma.video.create({
      data: {
        title: `Test Video ${i}`,
        description: `Ovo je test video broj ${i}. Sadrži testni sadržaj za demonstraciju platforme.`,
        tags: ['test', `video${i}`, 'jutjubic'],
        videoPath: 'videos/sample.mp4',
        thumbnailPath: 'thumbnails/sample.jpg',
        userId: i % 2 === 0 ? user2.id : user1.id,
        viewCount: Math.floor(Math.random() * 100),
        latitude: 45.815 + Math.random() * 0.01,
        longitude: 15.982 + Math.random() * 0.01,
      },
    });
  }

  console.log('Created 5 test videos');

  // Create test comments
  const videos = await prisma.video.findMany();
  for (const video of videos) {
    for (let i = 0; i < 3; i++) {
      await prisma.comment.create({
        data: {
          text: `Ovo je test komentar ${i + 1} na video "${video.title}"`,
          userId: i % 2 === 0 ? user1.id : user2.id,
          videoId: video.id,
        },
      });
    }
  }

  console.log('Created test comments');
  console.log('Seeding complete!');
  console.log('\nTest credentials:');
  console.log('  Email: test@jutjubic.com');
  console.log('  Password: password123');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
