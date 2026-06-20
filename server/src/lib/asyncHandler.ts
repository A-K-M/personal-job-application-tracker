import type { RequestHandler } from 'express';

// Wraps an async route handler so rejected promises reach Express's error
// middleware instead of becoming unhandled rejections (Express 4 limitation).
export function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
