import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler';
import { STATUSES } from '../lib/enums';
import { prisma } from '../lib/prisma';
import { serializeApplication } from '../lib/serialize';

export const dashboardRouter = Router();

// Summary statistics and follow-up reminders for the dashboard.
dashboardRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const today = new Date();
    const all = await prisma.jobApplication.findMany({
      orderBy: { createdAt: 'desc' },
    });
    const apps = all.map((a) => serializeApplication(a, today));

    const byStatus: Record<string, number> = Object.fromEntries(
      STATUSES.map((s) => [s, 0]),
    );
    for (const a of apps) {
      byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
    }

    const todayList = apps.filter((a) => a.followUpStatus === 'today');
    const overdueList = apps.filter((a) => a.followUpStatus === 'overdue');
    const upcomingList = apps.filter((a) => a.followUpStatus === 'upcoming');

    res.json({
      totals: {
        total: apps.length,
        byStatus,
        needFollowUp: todayList.length + upcomingList.length,
        overdue: overdueList.length,
      },
      followUps: {
        today: todayList,
        overdue: overdueList,
        upcoming: upcomingList,
      },
      recent: apps.slice(0, 5),
    });
  }),
);
