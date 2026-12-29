import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { LocaleResponse } from '@sala15/shared-types';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('locales')
@Controller('locales')
export class LocalesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'List the languages offered to the public' })
  @ApiOkResponse({ description: 'The active locales, ordered by code' })
  findActive(): Promise<LocaleResponse[]> {
    return this.prisma.locale.findMany({
      where: { active: true },
      select: { code: true, name: true },
      orderBy: { code: 'asc' },
    });
  }
}
