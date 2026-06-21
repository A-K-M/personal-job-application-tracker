import { execSync } from 'node:child_process';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { prisma } from '../src/lib/prisma';

// Build the test database schema once, then reset rows between tests.
beforeAll(() => {
  execSync('npx prisma db push --skip-generate --accept-data-loss', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  });
});

beforeEach(async () => {
  await prisma.profile.deleteMany();
  await prisma.applicationActivity.deleteMany();
  await prisma.jobApplication.deleteMany();
  await prisma.syncProposal.deleteMany();
  await prisma.processedEmail.deleteMany();
  await prisma.emailSync.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
