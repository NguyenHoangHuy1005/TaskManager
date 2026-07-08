import { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError, ZodIssue, ZodTypeAny } from 'zod';
import { AppError } from '../utils/AppError';

type ValidationSchemas = {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
};

const formatZodError = (error: ZodError): string => {
  return error.issues.map((issue: ZodIssue) => issue.message).join(', ');
};

export const validateRequest = (schemas: ValidationSchemas): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }

      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }

      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(new AppError(formatZodError(error), 400));
        return;
      }

      next(error);
    }
  };
};