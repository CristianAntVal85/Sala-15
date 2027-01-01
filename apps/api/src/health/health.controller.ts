import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { ApiErrorDto } from '../common/api-error.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { HealthDto } from './health.dto.js';

@ApiTags('health')
@Public()
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Check that the API and its database are up' })
  @ApiOkResponse({
    description: 'The API and the database are running',
    type: HealthDto,
  })
  @ApiServiceUnavailableResponse({
    description: 'The database does not respond',
    type: ApiErrorDto,
  })
  async check(): Promise<HealthDto> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      // Logged here only: the response must not leak connection details.
      this.logger.error('Database health check failed', error);
      throw new ServiceUnavailableException();
    }
    return { status: 'ok' };
  }
}
