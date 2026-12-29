import { ApiProperty } from '@nestjs/swagger';
import type { HealthResponse } from '@sala15/shared-types';

export class HealthDto implements HealthResponse {
  @ApiProperty({ enum: ['ok'] })
  status: 'ok';
}
