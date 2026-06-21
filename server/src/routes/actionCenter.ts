import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler';
import { prisma } from '../lib/prisma';
import { serializeApplication } from '../lib/serialize';

export const actionCenterRouter = Router();

actionCenterRouter.get('/', asyncHandler(async (_req, res) => {
  const now = new Date();
  const staleBefore = new Date(now);
  staleBefore.setDate(staleBefore.getDate() - 14);
  const apps = (await prisma.jobApplication.findMany({ orderBy: { updatedAt: 'desc' } }))
    .map((app) => serializeApplication(app, now));
  const terminal = new Set(['OFFER', 'REJECTED', 'WITHDRAWN', 'GHOSTED']);

  res.json({
    followUps: {
      overdue: apps.filter((app) => app.followUpStatus === 'overdue'),
      today: apps.filter((app) => app.followUpStatus === 'today'),
      upcoming: apps.filter((app) => app.followUpStatus === 'upcoming'),
    },
    stale: apps.filter(
      (app) => !terminal.has(app.status) && app.updatedAt.getTime() < staleBefore.getTime(),
    ),
    pendingProposals: await prisma.syncProposal.count({ where: { state: 'pending' } }),
  });
}));
