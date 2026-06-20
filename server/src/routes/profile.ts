import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler';
import { prisma } from '../lib/prisma';
import { formatZodError, profileSchema } from '../lib/validation';

const PROFILE_ID = 1;

export const profileRouter = Router();

profileRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const profile = await prisma.profile.findUnique({ where: { id: PROFILE_ID } });
    res.json(
      profile ?? {
        id: PROFILE_ID,
        resumeText: null,
        skills: null,
        targetRoles: null,
        targetSalary: null,
        dealBreakers: null,
        updatedAt: null,
      },
    );
  }),
);

profileRouter.put(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: 'Validation failed', fields: formatZodError(parsed.error) });
    }

    const profile = await prisma.profile.upsert({
      where: { id: PROFILE_ID },
      create: { id: PROFILE_ID, ...parsed.data },
      update: parsed.data,
    });
    res.json(profile);
  }),
);
