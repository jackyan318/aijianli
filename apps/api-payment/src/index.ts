import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import Stripe from 'stripe';
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import { createRequestLogger } from '@aijianli/logger';
import subscriptionRoutes from './routes/subscription.js';
import webhookRoutes from './routes/webhook.js';
import { loggingMiddleware, errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const logger = createRequestLogger('api-payment');

const app = express();
const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Initialize Stripe
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

// Trust proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later',
        traceId: (req as any).traceId,
      },
    });
  },
});
app.use(limiter);

// Health check
app.get('/health', async (req, res) => {
  const checks = {
    service: 'api-payment',
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {
      database: await checkDatabase(),
      redis: await checkRedis(),
      stripe: await checkStripe(),
    },
  };

  const allHealthy = Object.values(checks.checks).every(c => c.status === 'ok');
  res.status(allHealthy ? 200 : 503).json(checks);
});

async function checkDatabase(): Promise<{ status: string; latency?: number; message?: string }> {
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'ok', latency: Date.now() - start };
  } catch (error) {
    return { status: 'error', message: (error as Error).message };
  }
}

async function checkRedis(): Promise<{ status: string; latency?: number; message?: string }> {
  try {
    const start = Date.now();
    await redis.ping();
    return { status: 'ok', latency: Date.now() - start };
  } catch (error) {
    return { status: 'error', message: (error as Error).message };
  }
}

async function checkStripe(): Promise<{ status: string; latency?: number; message?: string }> {
  try {
    const start = Date.now();
    await stripe.balance.retrieve();
    return { status: 'ok', latency: Date.now() - start };
  } catch (error) {
    return { status: 'error', message: (error as Error).message };
  }
}

// Webhook route (needs raw body - before logging middleware)
app.use('/api/webhook/stripe', webhookRoutes);

// Request logging middleware (after webhook to avoid logging raw body)
app.use(loggingMiddleware);

// Regular JSON parsing for other routes
app.use(express.json());

// Routes
app.use('/api/subscription', subscriptionRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.logger.fatal({ error: { message: error.message, stack: error.stack } }, 'Uncaught exception');
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.logger.error({ reason }, 'Unhandled rejection');
});

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => {
  logger.info(`Payment service running on port ${PORT}`, {
    env: process.env.NODE_ENV || 'development',
    port: PORT,
  });
});

export { prisma, redis };
