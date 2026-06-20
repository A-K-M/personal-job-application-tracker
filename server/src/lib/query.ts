import type { Prisma } from '@prisma/client';

// Builds the Prisma `where` clause from list query parameters.
export function buildWhere(query: {
  search?: unknown;
  location?: unknown;
  status?: unknown;
  workType?: unknown;
  employmentType?: unknown;
  followUp?: unknown;
}): Prisma.JobApplicationWhereInput {
  const where: Prisma.JobApplicationWhereInput = {};
  if (query.location) where.location = { contains: String(query.location) };
  if (query.status) where.status = String(query.status);
  if (query.workType) where.workType = String(query.workType);
  if (query.employmentType) where.employmentType = String(query.employmentType);

  const today = new Date();
  const startOfToday = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setUTCDate(startOfTomorrow.getUTCDate() + 1);

  switch (String(query.followUp)) {
    case 'scheduled':
      where.followUpDate = { not: null };
      break;
    case 'today':
      where.followUpDate = { gte: startOfToday, lt: startOfTomorrow };
      break;
    case 'overdue':
      where.followUpDate = { lt: startOfToday };
      break;
    case 'upcoming':
      where.followUpDate = { gte: startOfTomorrow };
      break;
  }

  if (query.search) {
    const q = String(query.search);
    where.OR = [
      { companyName: { contains: q } },
      { jobTitle: { contains: q } },
      { location: { contains: q } },
      { contactName: { contains: q } },
      { notes: { contains: q } },
    ];
  }
  return where;
}

// Maps a sortBy value to a Prisma `orderBy` clause.
export function buildOrderBy(
  sortBy: unknown,
): Prisma.JobApplicationOrderByWithRelationInput {
  switch (String(sortBy)) {
    case 'oldest':
      return { createdAt: 'asc' };
    case 'company':
      return { companyName: 'asc' };
    case 'status':
      return { status: 'asc' };
    case 'salary':
      return { salaryMax: 'desc' };
    case 'followUp':
      return { followUpDate: 'asc' };
    case 'newest':
    default:
      return { createdAt: 'desc' };
  }
}
