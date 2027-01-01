import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { verifyPassword } from '../users/password.js';
import { AuthService } from './auth.service.js';
import { RefreshTokensService } from './refresh-tokens.service.js';

vi.mock('../users/password.js', () => ({
  hashPassword: vi.fn(async () => 'dummy-hash'),
  verifyPassword: vi.fn(async () => false),
}));

describe('AuthService', () => {
  it('verifies a hash even when the email is unknown', async () => {
    const prisma = { user: { findUnique: async () => null } };
    const service = new AuthService(
      prisma as unknown as PrismaService,
      {} as JwtService,
      {} as RefreshTokensService,
    );

    await expect(
      service.login(
        { email: 'nobody@example.com', password: 'whatever' },
        '203.0.113.5',
      ),
    ).rejects.toThrow('Invalid email or password');
    // Skipping it would answer faster and tell which emails are registered.
    expect(verifyPassword).toHaveBeenCalledWith('dummy-hash', 'whatever');
  });
});
