import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '@sala15/shared-types';

export const ROLES = 'roles';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES, roles);
