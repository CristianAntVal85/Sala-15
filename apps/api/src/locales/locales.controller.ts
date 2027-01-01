import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LocaleDto } from './locale.dto.js';

@ApiTags('locales')
@Public()
@Controller('locales')
export class LocalesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'List the languages offered to the public' })
  @ApiOkResponse({
    description: 'The active locales, ordered by code',
    type: [LocaleDto],
  })
  findActive(): Promise<LocaleDto[]> {
    return this.prisma.locale.findMany({
      where: { active: true },
      select: { code: true, name: true },
      orderBy: { code: 'asc' },
    });
  }
}
