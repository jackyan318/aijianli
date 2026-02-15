import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import { createRequestLogger } from '@aijianli/logger';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import { loggingMiddleware, errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const logger = createRequestLogger('api-user');

const app = express();
const prisma = new PrismaClient();

// Redis connection
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use(loggingMiddleware);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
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

// Health check (detailed)
app.get('/health', async (req, res) => {
  const checks = {
    service: 'api-user',
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {
      database: await checkDatabase(),
      redis: await checkRedis(),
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

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', userRoutes);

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

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  logger.info(`User service running on port ${PORT}`, {
    env: process.env.NODE_ENV || 'development',
    port: PORT,
  });
});

export { prisma, redis };
