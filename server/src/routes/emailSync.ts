import { Router } from 'express';
import { recordActivity } from '../lib/activity';
import { AiNotConfiguredError } from '../lib/ai';
import { asyncHandler } from '../lib/asyncHandler';
import { extractFromEmail } from '../lib/emailExtract';
import {
  SEARCH_QUERY,
  runSync,
} from '../lib/emailSyncService';
import { getGmailClient, getMessage, listMessageIds } from '../lib/gmail';
import { prisma } from '../lib/prisma';
import { isRecordNotFound } from '../lib/prismaErrors';
import { serializeApplication } from '../lib/serialize';

export const emailSyncRouter = Router();

// Connection status + pending review count.
emailSyncRouter.get(
  '/status',
  asyncHandler(async (_req, res) => {
    const sync = await prisma.emailSync.findUnique({ where: { id: 1 } });
    const pendingCount = await prisma.syncProposal.count({
      where: { state: 'pending' },
    });
    res.json({
      connected: Boolean(sync?.refreshToken),
      email: sync?.email ?? null,
      lastSyncedAt: sync?.lastSyncedAt ?? null,
      pendingCount,
    });
  }),
);

// Pull recent emails and build review proposals.
emailSyncRouter.post(
  '/run',
  asyncHandler(async (_req, res) => {
    const sync = await prisma.emailSync.findUnique({ where: { id: 1 } });
    if (!sync?.refreshToken) {
      return res
        .status(400)
        .json({ error: 'Connect Gmail first: run `npm run gmail:auth`.' });
    }

    const gmail = getGmailClient(sync.refreshToken);
    try {
      const result = await runSync({
        prisma,
        listMessageIds: () => listMessageIds(gmail, SEARCH_QUERY),
        getMessage: (id) => getMessage(gmail, id),
        extract: extractFromEmail,
      });
      res.json(result);
    } catch (err) {
      if (err instanceof AiNotConfiguredError) {
        return res
          .status(503)
          .json({ error: 'AI is not configured. Add OPENAI_API_KEY to server/.env.' });
      }
      const status = (err as { code?: number })?.code;
      if (status === 401 || status === 403) {
        return res
          .status(401)
          .json({ error: 'Gmail authorization failed. Reconnect with `npm run gmail:auth`.' });
      }
      throw err;
    }
  }),
);

// Pending proposals, newest first.
emailSyncRouter.get(
  '/proposals',
  asyncHandler(async (_req, res) => {
    const proposals = await prisma.syncProposal.findMany({
      where: { state: 'pending' },
      orderBy: { createdAt: 'desc' },
    });
    res.json(proposals);
  }),
);

// Approve a proposal — create or update the application, then mark it approved.
emailSyncRouter.post(
  '/proposals/:id/approve',
  asyncHandler(async (req, res) => {
    const proposal = await prisma.syncProposal.findUnique({
      where: { id: req.params.id },
    });
    if (!proposal) {
      return res.status(404).json({ error: 'Proposal not found' });
    }
    if (proposal.state !== 'pending') {
      return res.status(409).json({ error: 'Proposal already reviewed' });
    }
    if (proposal.action === 'update' && !proposal.targetApplicationId) {
      return res.status(400).json({ error: 'Proposal has no target application' });
    }
    if (proposal.action !== 'update' && (!proposal.company || !proposal.jobTitle)) {
      return res
        .status(400)
        .json({ error: 'Proposal is missing a company or job title' });
    }

    const previous =
      proposal.action === 'update'
        ? await prisma.jobApplication.findUnique({
            where: { id: proposal.targetApplicationId! },
          })
        : null;
    if (proposal.action === 'update' && !previous) {
      return res.status(404).json({ error: 'Target application not found' });
    }

    try {
      // Apply the change and mark the proposal reviewed atomically, so a failure
      // can't leave it pending and re-approvable (which would duplicate work).
      const application = await prisma.$transaction(async (tx) => {
        let record;
        if (proposal.action === 'update') {
          record = await tx.jobApplication.update({
            where: { id: proposal.targetApplicationId! },
            data: { status: proposal.proposedStatus ?? undefined },
          });
          if (previous!.status !== record.status) {
            await recordActivity(
              tx,
              record.id,
              'STATUS_CHANGED',
              `Status changed to ${record.status} (from email)`,
            );
          }
        } else {
          record = await tx.jobApplication.create({
            data: {
              companyName: proposal.company!,
              jobTitle: proposal.jobTitle!,
              location: proposal.location,
              status: proposal.proposedStatus ?? 'APPLIED',
            },
          });
          await recordActivity(
            tx,
            record.id,
            'APPLICATION_CREATED',
            'Application created from email',
          );
        }
        await tx.syncProposal.update({
          where: { id: proposal.id },
          data: { state: 'approved' },
        });
        return record;
      });
      res.json(serializeApplication(application));
    } catch (err) {
      if (isRecordNotFound(err)) {
        return res.status(404).json({ error: 'Target application not found' });
      }
      throw err;
    }
  }),
);

// Reject a proposal — no change to applications.
emailSyncRouter.post(
  '/proposals/:id/reject',
  asyncHandler(async (req, res) => {
    try {
      await prisma.syncProposal.update({
        where: { id: req.params.id },
        data: { state: 'rejected' },
      });
      res.status(204).send();
    } catch (err) {
      if (isRecordNotFound(err)) {
        return res.status(404).json({ error: 'Proposal not found' });
      }
      throw err;
    }
  }),
);
