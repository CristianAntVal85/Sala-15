import { randomUUID } from 'node:crypto';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword, verifyPassword } from '../users/password.js';
import type { AuthenticatedUser } from './authenticated-user.js';
import type { LoginDto } from './login.dto.js';
import { RefreshTokensService } from './refresh-tokens.service.js';

export interface Session {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  // Verified when there is no account, so that answer takes just as long.
  private readonly dummyHash = hashPassword(randomUUID());

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly refreshTokens: RefreshTokensService,
  ) {}

  async login({ email, password }: LoginDto, ip: string): Promise<Session> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const matches = await verifyPassword(
      user?.passwordHash ?? (await this.dummyHash),
      password,
    );

    // One message for every case: it must not reveal which emails exist.
    if (!user?.passwordHash || !matches) {
      // Neither the email nor the password: a log is no place for them.
      this.logger.warn(`Failed login attempt from ${ip}`);
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      accessToken: await this.signAccessToken(user),
      refreshToken: await this.refreshTokens.issue(user.id, 'web'),
    };
  }

  async refresh(spentToken: string | undefined): Promise<Session> {
    const { user, refreshToken } = await this.refreshTokens.rotate(
      spentToken ?? '',
    );

    return { accessToken: await this.signAccessToken(user), refreshToken };
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    await this.refreshTokens.revoke(refreshToken ?? '');
  }

  private signAccessToken({ id, role }: AuthenticatedUser): Promise<string> {
    return this.jwt.signAsync({ sub: id, role });
  }
}
