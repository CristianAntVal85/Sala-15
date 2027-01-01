import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { UserRole } from '@sala15/shared-types';
import { isUUID } from 'class-validator';
import type {
  AuthenticatedRequest,
  AuthenticatedUser,
} from './authenticated-user.js';
import { IS_PUBLIC } from './public.decorator.js';

export const INVALID_TOKEN = 'Missing or invalid access token';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException(INVALID_TOKEN);
    }

    request.user = await this.readToken(token);

    return true;
  }

  private async readToken(token: string): Promise<AuthenticatedUser> {
    const { sub, role, exp } = await this.jwt
      .verifyAsync<{ sub?: string; role: UserRole; exp?: number }>(token)
      .catch(() => {
        throw new UnauthorizedException(INVALID_TOKEN);
      });
    // A good signature is not enough: the token must expire and name an account.
    if (!exp || !sub || !isUUID(sub)) {
      throw new UnauthorizedException(INVALID_TOKEN);
    }

    return { id: sub, role };
  }
}
