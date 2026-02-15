import { describe, it, expect, beforeEach, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Mock dependencies
vi.mock('@prisma/client', () => ({
  PrismaClient: vi.fn(() => ({
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    $queryRaw: vi.fn(),
    $disconnect: vi.fn(),
  })),
}));

vi.mock('ioredis', () => ({
  default: vi.fn(() => ({
    ping: vi.fn(),
    quit: vi.fn(),
  })),
}));

describe('Auth Utilities', () => {
  describe('Password hashing', () => {
    it('should hash password correctly', async () => {
      const password = 'testPassword123';
      const hash = await bcrypt.hash(password, 12);

      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
      expect(await bcrypt.compare(password, hash)).toBe(true);
    });

    it('should return false for wrong password', async () => {
      const password = 'testPassword123';
      const hash = await bcrypt.hash(password, 12);

      expect(await bcrypt.compare('wrongPassword', hash)).toBe(false);
    });
  });

  describe('JWT Token', () => {
    const secret = 'test-secret';

    it('should generate valid token', () => {
      const payload = { userId: 'test-user-id' };
      const token = jwt.sign(payload, secret, { expiresIn: '1h' });

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });

    it('should verify token correctly', () => {
      const payload = { userId: 'test-user-id' };
      const token = jwt.sign(payload, secret, { expiresIn: '1h' });
      const decoded = jwt.verify(token, secret) as { userId: string };

      expect(decoded.userId).toBe(payload.userId);
    });

    it('should throw error for invalid token', () => {
      const invalidToken = 'invalid.token.here';

      expect(() => jwt.verify(invalidToken, secret)).toThrow();
    });
  });
});
