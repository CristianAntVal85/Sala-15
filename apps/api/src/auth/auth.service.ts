import { randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { LoginResponse } from '@sala15/shared-types';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword, verifyPassword } from '../users/password.js';
import type { LoginDto } from './login.dto.js';

@Injectable()
export class AuthService {
  // Verified when there is no account, so that answer takes just as long.
  private readonly dummyHash = hashPassword(randomUUID());

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login({ email, password }: LoginDto): Promise<LoginResponse> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const matches = await verifyPassword(
      user?.passwordHash ?? (await this.dummyHash),
      password,
    );

    // One message for every case: it must not reveal which emails exist.
    if (!user?.passwordHash || !matches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      accessToken: await this.jwt.signAsync({ sub: user.id, role: user.role }),
    };
  }
}
