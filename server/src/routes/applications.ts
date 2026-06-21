import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler';
import { recordActivity } from '../lib/activity';
import { prisma } from '../lib/prisma';
import { isRecordNotFound } from '../lib/prismaErrors';
import { buildOrderBy, buildWhere } from '../lib/query';
import { serializeApplication } from '../lib/serialize';
import {
  AiNotConfiguredError,
  getAiModel,
  runJobFitAnalysis,
} from '../lib/ai';
import {
  createApplicationSchema,
  formatZodError,
  updateApplicationSchema,
} from '../lib/validation';

export const applicationsRouter = Router();

// List applications with optional search, filtering, and sorting.
applicationsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const applications = await prisma.jobApplication.findMany({
      where: buildWhere(req.query),
      orderBy: buildOrderBy(req.query.sortBy),
    });
    res.json(applications.map((a) => serializeApplication(a)));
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
    const created = await prisma.$transaction(async (tx) => {
      const application = await tx.jobApplication.create({ data: parsed.data });
      await recordActivity(tx, application.id, 'APPLICATION_CREATED', 'Application created');
      return application;
    });
    res.status(201).json(serializeApplication(created));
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
    res.json(serializeApplication(application));
  }),
);

applicationsRouter.get('/:id/activity', asyncHandler(async (req, res) => {
  const activities = await prisma.applicationActivity.findMany({
    where: { applicationId: req.params.id }, orderBy: { createdAt: 'desc' },
  });
  res.json(activities);
}));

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
      const existing = await prisma.jobApplication.findUnique({
        where: { id: req.params.id },
      });
      if (!existing) {
        return res.status(404).json({ error: 'Application not found' });
      }
      const descriptionChanged =
        parsed.data.jobDescription !== undefined &&
        parsed.data.jobDescription !== existing.jobDescription;
      const updated = await prisma.$transaction(async (tx) => {
        const application = await tx.jobApplication.update({
          where: { id: req.params.id },
          data: {
            ...parsed.data,
            ...(descriptionChanged ? {
              fitScore: null, aiAnalysisJson: null, analysisModel: null, analyzedAt: null,
            } : {}),
          },
        });
        if (existing.status !== application.status) {
          await recordActivity(tx, application.id, 'STATUS_CHANGED', `Status changed to ${application.status}`);
        }
        if (existing.followUpDate?.getTime() !== application.followUpDate?.getTime()) {
          await recordActivity(tx, application.id, 'FOLLOW_UP_CHANGED', application.followUpDate ? 'Follow-up date updated' : 'Follow-up cleared');
        }
        return application;
      });
      res.json(serializeApplication(updated));
    } catch (err) {
      if (isRecordNotFound(err)) {
        return res.status(404).json({ error: 'Application not found' });
      }
      throw err;
    }
  }),
);

// Analyze the job description against the saved single-user AI profile.
applicationsRouter.post(
  '/:id/analyze',
  asyncHandler(async (req, res) => {
    const [application, profile] = await Promise.all([
      prisma.jobApplication.findUnique({ where: { id: req.params.id } }),
      prisma.profile.findUnique({ where: { id: 1 } }),
    ]);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    if (!application.jobDescription?.trim()) {
      return res.status(400).json({
        error: 'Add a job description before running AI analysis.',
      });
    }
    if (!profile || (!profile.resumeText?.trim() && !profile.skills?.trim())) {
      return res.status(400).json({
        error: 'Add resume text or skills to your AI profile before analysis.',
      });
    }

    try {
      const analysis = await runJobFitAnalysis(application, profile);
      const updated = await prisma.jobApplication.update({
        where: { id: application.id },
        data: {
          fitScore: analysis.score,
          aiAnalysisJson: JSON.stringify(analysis),
          analysisModel: getAiModel(),
          analyzedAt: new Date(),
        },
      });
      res.json(serializeApplication(updated));
    } catch (err) {
      if (err instanceof AiNotConfiguredError) {
        return res.status(503).json({
          error: 'AI is not configured. Add OPENAI_API_KEY to server/.env.',
        });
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
