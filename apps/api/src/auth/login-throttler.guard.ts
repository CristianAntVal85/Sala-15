import {
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

// Attempts each visitor gets per window, successful ones included.
export const LOGIN_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 60_000;

@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {
  private readonly log = new Logger(LoginThrottlerGuard.name);

  // Same shape as the other errors of the API.
  protected throwThrottlingException(context: ExecutionContext): Promise<void> {
    // Without it, an attack would stop showing up after the fifth attempt.
    const { ip } = context.switchToHttp().getRequest<Request>();
    this.log.warn(`Blocked login attempt from ${ip}`);
    throw new HttpException(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        error: 'Too Many Requests',
        message: 'Too many login attempts, try again later',
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
