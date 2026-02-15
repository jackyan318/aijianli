import { Request, Response, NextFunction } from 'express';
import {
  createRequestLogger,
  generateTraceId,
  LogContext,
} from '@aijianli/logger';

const requestLogger = createRequestLogger('api-payment');

// Extend Express Request to include traceId and userId
declare global {
  namespace Express {
    interface Request {
      traceId: string;
      userId?: string;
    }
  }
}

/**
 * Request logging middleware
 * Adds traceId to request and logs request/response
 */
export function loggingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const traceId = (req.headers['x-trace-id'] as string) || generateTraceId();
  const startTime = Date.now();

  // Attach traceId to request
  req.traceId = traceId;

  // Set traceId in response headers
  res.setHeader('X-Trace-Id', traceId);

  // Log request
  requestLogger.logRequest({
    traceId,
    userId: (req as any).userId,
    method: req.method,
    path: req.path,
    query: req.query as Record<string, string>,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  });

  // Log response on finish
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    requestLogger.logResponse({
      traceId,
      userId: (req as any).userId,
      statusCode: res.statusCode,
      duration,
    });
  });

  next();
}

/**
 * Create a log context from request
 */
export function getLogContext(req: Request): LogContext {
  return {
    traceId: req.traceId,
    userId: req.userId,
  };
}

export { requestLogger };
