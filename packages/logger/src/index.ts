import pino, { Logger, LoggerOptions } from 'pino';
import { v4 as uuidv4 } from 'uuid';

export interface LogContext {
  traceId?: string;
  userId?: string;
  [key: string]: unknown;
}

export interface RequestLogContext extends LogContext {
  method: string;
  path: string;
  query?: Record<string, string>;
  ip?: string;
  userAgent?: string;
}

export interface ResponseLogContext extends LogContext {
  statusCode: number;
  duration: number;
}

export interface ErrorLogContext extends LogContext {
  error: {
    code: string;
    message: string;
    stack?: string;
  };
}

export interface LoggerConfig {
  service: string;
  level?: string;
  prettyPrint?: boolean;
}

/**
 * Create a structured logger instance
 */
export function createLogger(config: LoggerConfig): Logger {
  const options: LoggerOptions = {
    name: config.service,
    level: config.level || process.env.LOG_LEVEL || 'info',
    timestamp: pino.stdTimeFunctions.isoTime,
    base: {
      service: config.service,
      env: process.env.NODE_ENV || 'development',
    },
    formatters: {
      level: (label) => ({ level: label }),
    },
  };

  // Use pino-pretty in development
  const transport = config.prettyPrint || process.env.NODE_ENV !== 'production'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined;

  return pino({
    ...options,
    transport,
  } as LoggerOptions);
}

/**
 * Create a request logger with helper methods
 */
export function createRequestLogger(service: string) {
  const logger = createLogger({ service });

  return {
    logger,

    /**
     * Log incoming request
     */
    logRequest(context: RequestLogContext): void {
      logger.info(
        {
          traceId: context.traceId,
          userId: context.userId,
          method: context.method,
          path: context.path,
          query: context.query,
          ip: context.ip,
          userAgent: context.userAgent,
        },
        'Request received'
      );
    },

    /**
     * Log outgoing response
     */
    logResponse(context: ResponseLogContext): void {
      const logLevel = context.statusCode >= 400 ? 'warn' : 'info';
      logger[logLevel](
        {
          traceId: context.traceId,
          userId: context.userId,
          statusCode: context.statusCode,
          duration: context.duration,
        },
        'Response sent'
      );
    },

    /**
     * Log error
     */
    logError(context: ErrorLogContext): void {
      logger.error(
        {
          traceId: context.traceId,
          userId: context.userId,
          error: context.error,
        },
        context.error.message
      );
    },

    /**
     * Log info message
     */
    info(message: string, context?: LogContext): void {
      logger.info(context || {}, message);
    },

    /**
     * Log warning message
     */
    warn(message: string, context?: LogContext): void {
      logger.warn(context || {}, message);
    },

    /**
     * Log debug message
     */
    debug(message: string, context?: LogContext): void {
      logger.debug(context || {}, message);
    },
  };
}

export type RequestLogger = ReturnType<typeof createRequestLogger>;

/**
 * Generate a new trace ID
 */
export function generateTraceId(): string {
  return uuidv4();
}

/**
 * App Error class for structured error handling
 */
export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Common error codes
 */
export const ErrorCodes = {
  // Authentication
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',

  // Resources
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  EMAIL_EXISTS: 'EMAIL_EXISTS',

  // Subscription
  SUBSCRIPTION_REQUIRED: 'SUBSCRIPTION_REQUIRED',
  SUBSCRIPTION_EXPIRED: 'SUBSCRIPTION_EXPIRED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  // Processing
  AI_PROCESSING_FAILED: 'AI_PROCESSING_FAILED',
  PDF_PARSE_FAILED: 'PDF_PARSE_FAILED',
  PDF_GENERATION_FAILED: 'PDF_GENERATION_FAILED',

  // Server
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
