import { app } from './app';
import { prisma } from './lib/prisma';

const port = Number(process.env.PORT) || 3000;

const server = app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}/api`);
});

// Close the HTTP server and DB connection cleanly on shutdown.
async function shutdown() {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
