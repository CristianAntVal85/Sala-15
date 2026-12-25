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
import type { HealthResponse } from '@sala15/shared-types';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Check that the API and its database are up' })
  @ApiOkResponse({ description: 'The API and the database are running' })
  @ApiServiceUnavailableResponse({
    description: 'The database does not respond',
  })
  async check(): Promise<HealthResponse> {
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
