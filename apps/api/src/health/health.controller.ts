import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check that the API is up' })
  @ApiOkResponse({ description: 'The API is running' })
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
