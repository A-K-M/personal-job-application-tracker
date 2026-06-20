import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler';
import { prisma } from '../lib/prisma';
import { createApplicationSchema, formatZodError } from '../lib/validation';

export const applicationsRouter = Router();

// List all applications, newest first.
applicationsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const applications = await prisma.jobApplication.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(applications);
  }),
);

// Create an application.
applicationsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = createApplicationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: 'Validation failed', fields: formatZodError(parsed.error) });
    }
    const created = await prisma.jobApplication.create({ data: parsed.data });
    res.status(201).json(created);
  }),
);
