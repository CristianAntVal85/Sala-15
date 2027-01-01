import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@sala15/shared-types';
import type { Request } from 'express';

// What the access token says about the caller.
export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

export type AuthenticatedRequest = Request & { user?: AuthenticatedUser };

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
