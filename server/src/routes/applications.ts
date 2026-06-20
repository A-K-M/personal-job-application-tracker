import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler';
import { prisma } from '../lib/prisma';
import { isRecordNotFound } from '../lib/prismaErrors';
import {
  createApplicationSchema,
  formatZodError,
  updateApplicationSchema,
} from '../lib/validation';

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

// Get one application.
applicationsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const application = await prisma.jobApplication.findUnique({
      where: { id: req.params.id },
    });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(application);
  }),
);

// Update an application (full replace).
applicationsRouter.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = updateApplicationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: 'Validation failed', fields: formatZodError(parsed.error) });
    }
    try {
      const updated = await prisma.jobApplication.update({
        where: { id: req.params.id },
        data: parsed.data,
      });
      res.json(updated);
    } catch (err) {
      if (isRecordNotFound(err)) {
        return res.status(404).json({ error: 'Application not found' });
      }
      throw err;
    }
  }),
);

// Delete an application.
applicationsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    try {
      await prisma.jobApplication.delete({ where: { id: req.params.id } });
      res.status(204).send();
    } catch (err) {
      if (isRecordNotFound(err)) {
        return res.status(404).json({ error: 'Application not found' });
      }
      throw err;
    }
  }),
);
