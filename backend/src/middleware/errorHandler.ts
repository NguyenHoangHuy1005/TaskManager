import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

const sendErrorResponse = (
  res: Response,
  statusCode: number,
  message: string
): void => {
  res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};

/**
 * Central error-handling middleware.
 * Must be registered LAST in app.ts (after all routes).
 * Handles: AppError, Mongoose validation/cast errors, and unknown errors.
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  console.error('[ERROR]', err.message);

  // ── Our own operational errors (thrown with AppError) ───────────────────────
  if (err instanceof AppError) {
    sendErrorResponse(res, err.statusCode, err.message);
    return;
  }

  // ── Mongoose: document not found ────────────────────────────────────────────
  if (err instanceof MongooseError.DocumentNotFoundError) {
    sendErrorResponse(res, 404, 'Resource not found');
    return;
  }

  // ── Mongoose: invalid ObjectId cast (e.g. /api/todos/not-an-id) ─────────────
  if (err instanceof MongooseError.CastError) {
    sendErrorResponse(res, 400, `Invalid ${err.path}: ${err.value}`);
    return;
  }

  // ── Mongoose: schema validation failed ──────────────────────────────────────
  if (err instanceof MongooseError.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    sendErrorResponse(res, 400, messages.join(', '));
    return;
  }

  // ── Zod: request validation errors ─────────────────────────────────────────
  if (err instanceof ZodError) {
    const messages = err.issues.map((issue) => issue.message);
    sendErrorResponse(res, 400, messages.join(', '));
    return;
  }

  // ── MongoDB: duplicate key (unique index violation) ──────────────────────────
  if ((err as NodeJS.ErrnoException).code === '11000') {
    sendErrorResponse(res, 409, 'Duplicate value — resource already exists');
    return;
  }

  // ── Unknown / programmer errors ──────────────────────────────────────────────
  sendErrorResponse(
    res,
    500,
    process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message
  );
};
