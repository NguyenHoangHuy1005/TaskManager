import { Response } from 'express';

/**
 * Sends a successful JSON response with a consistent envelope.
 * Always use this instead of calling res.json() directly in controllers.
 */
export const sendSuccess = <T>(
  res: Response,
  message: string,
  data?: T,
  statusCode = 200
): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Sends an error JSON response with a consistent envelope.
 * Prefer throwing AppError instead; this is a fallback for explicit sends.
 */
export const sendError = (
  res: Response,
  message: string,
  statusCode = 500
): Response => {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};
