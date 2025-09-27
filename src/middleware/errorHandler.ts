import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/appError';

const formatError = (error: Error, statusCode: number) => ({
  error: {
    code: error instanceof AppError ? error.code : 'internal_error',
    message: error.message || 'An unexpected error occurred',
    details: error instanceof AppError ? error.details ?? {} : {},
  },
  statusCode,
});

export const notFoundHandler = (_req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: 'resource_not_found',
      message: 'The requested resource could not be found',
      details: {},
    },
  });
};

export const errorHandler = (error: Error, req: Request, res: Response, _next: NextFunction) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const payload = formatError(error, statusCode);

  res.status(statusCode).json({
    ...payload,
    error: {
      ...payload.error,
      details: {
        ...payload.error.details,
        requestId: req.requestId,
      },
    },
  });
};
