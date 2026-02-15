import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import {
  AppError,
  ErrorCodes,
  createRequestLogger,
} from '@aijianli/logger';

const logger = createRequestLogger('api-payment');

/**
 * Global error handler middleware
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const traceId = (req as any).traceId || res.getHeader('X-Trace-Id') as string;
  const userId = (req as any).userId;

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    logger.warn('Validation error', {
      traceId,
      userId,
      error: {
        code: ErrorCodes.VALIDATION_ERROR,
        message: 'Validation failed',
        details: err.errors,
      },
    });

    res.status(400).json({
      success: false,
      error: {
        code: ErrorCodes.VALIDATION_ERROR,
        message: 'Validation failed',
        details: err.errors,
        traceId,
      },
    });
    return;
  }

  // Handle Stripe errors
  if (err.type === 'StripeError') {
    const stripeErr = err as any;
    logger.logError({
      traceId,
      userId,
      error: {
        code: ErrorCodes.PAYMENT_FAILED,
        message: stripeErr.message,
        stack: stripeErr.stack,
      },
    });

    res.status(stripeErr.statusCode || 400).json({
      success: false,
      error: {
        code: ErrorCodes.PAYMENT_FAILED,
        message: stripeErr.message,
        traceId,
      },
    });
    return;
  }

  // Handle custom AppError
  if (err instanceof AppError) {
    logger.logError({
      traceId,
      userId,
      error: {
        code: err.code,
        message: err.message,
        stack: err.stack,
      },
    });

    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
        traceId,
      },
    });
    return;
  }

  // Handle unknown errors
  logger.logError({
    traceId,
    userId,
    error: {
      code: ErrorCodes.INTERNAL_ERROR,
      message: err.message,
      stack: err.stack,
    },
  });

  const isProduction = process.env.NODE_ENV === 'production';

  res.status(500).json({
    success: false,
    error: {
      code: ErrorCodes.INTERNAL_ERROR,
      message: isProduction ? 'An internal error occurred' : err.message,
      traceId,
      ...(isProduction ? {} : { stack: err.stack }),
    },
  });
}

/**
 * Not found handler
 */
export function notFoundHandler(
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const traceId = (req as any).traceId || res.getHeader('X-Trace-Id') as string;

  res.status(404).json({
    success: false,
    error: {
      code: ErrorCodes.NOT_FOUND,
      message: `Route ${req.method} ${req.path} not found`,
      traceId,
    },
  });
}

// Re-export AppError for convenience
export { AppError, ErrorCodes };
