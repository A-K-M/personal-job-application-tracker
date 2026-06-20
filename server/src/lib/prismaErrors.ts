import { Prisma } from '@prisma/client';

// True when Prisma failed because the target row does not exist (P2025).
export function isRecordNotFound(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025'
  );
}
