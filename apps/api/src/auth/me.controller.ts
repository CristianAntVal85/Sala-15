import { Controller, Get, Header, UnauthorizedException } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiErrorDto } from '../common/api-error.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CurrentUser, type AuthenticatedUser } from './authenticated-user.js';
import { INVALID_TOKEN } from './jwt-auth.guard.js';
import { MeDto } from './me.dto.js';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('me')
export class MeController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  // Personal data: no cache may keep it.
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Get the account of the access token' })
  @ApiOkResponse({ type: MeDto })
  @ApiUnauthorizedResponse({ type: ApiErrorDto })
  async find(@CurrentUser() { id }: AuthenticatedUser): Promise<MeDto> {
    const user = await this.prisma.user.findUnique({
      where: { id, anonymizedAt: null },
      select: { id: true, email: true, name: true, role: true },
    });
    // The token can outlive its account.
    if (!user) {
      throw new UnauthorizedException(INVALID_TOKEN);
    }

    return user;
  }
}
