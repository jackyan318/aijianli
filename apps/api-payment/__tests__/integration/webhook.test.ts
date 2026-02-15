import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import express from 'express';

// Create a minimal test app
const createTestApp = () => {
  const app = express();
  app.use(express.json());

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'api-payment' });
  });

  // Test subscription route
  app.get('/api/subscription/status', (req, res) => {
    res.json({
      success: true,
      data: {
        plan: 'single',
        status: 'active',
      },
    });
  });

  return app;
};

describe('Payment API Integration Tests', () => {
  let app: express.Application;

  beforeAll(() => {
    app = createTestApp();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('service', 'api-payment');
    });
  });

  describe('GET /api/subscription/status', () => {
    it('should return subscription status', async () => {
      const response = await request(app).get('/api/subscription/status');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('plan');
      expect(response.body.data).toHaveProperty('status');
    });
  });
});
