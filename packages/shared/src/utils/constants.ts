// Constants
export const APP_NAME = 'ResumeAI Pro';
export const APP_VERSION = '1.0.0';

// File upload limits
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = ['application/pdf'];
export const ALLOWED_EXTENSIONS = ['.pdf'];

// Subscription pricing
export const PRICING = {
  single: {
    amount: 999, // $9.99 in cents
    currency: 'USD',
    description: 'Single Resume Optimization'
  },
  unlimited: {
    amount: 1999, // $19.99 in cents
    currency: 'USD',
    description: 'Unlimited Optimizations (2 weeks)',
    durationDays: 14
  }
} as const;

// AI Processing
export const AI_PROCESSING_TIMEOUT = 60000; // 60 seconds
export const MAX_RESUME_TEXT_LENGTH = 50000; // characters

// Rate limiting
export const RATE_LIMITS = {
  upload: { windowMs: 60000, max: 10 }, // 10 uploads per minute
  api: { windowMs: 60000, max: 100 }, // 100 API calls per minute
  auth: { windowMs: 900000, max: 10 } // 10 auth attempts per 15 minutes
} as const;

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Token expiry
export const TOKEN_EXPIRY = {
  accessToken: '15m',
  refreshToken: '30d'
} as const;

// Error codes
export const ERROR_CODES = {
  // Auth errors
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_EXISTS: 'EMAIL_EXISTS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  UNAUTHORIZED: 'UNAUTHORIZED',

  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',

  // Resource errors
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',

  // Subscription errors
  SUBSCRIPTION_REQUIRED: 'SUBSCRIPTION_REQUIRED',
  SUBSCRIPTION_EXPIRED: 'SUBSCRIPTION_EXPIRED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  // AI errors
  AI_PROCESSING_FAILED: 'AI_PROCESSING_FAILED',
  PDF_PARSE_FAILED: 'PDF_PARSE_FAILED',

  // Server errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED'
} as const;
