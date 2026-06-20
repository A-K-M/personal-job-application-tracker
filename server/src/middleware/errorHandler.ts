import type { ErrorRequestHandler } from 'express';

// Central error handler: always responds with JSON, never an HTML stack page.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Body-parser failure (invalid JSON).
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
