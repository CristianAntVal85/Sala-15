import { ApiProperty } from '@nestjs/swagger';
import type { LocaleResponse } from '@sala15/shared-types';

export class LocaleDto implements LocaleResponse {
  @ApiProperty({ example: 'es' })
  code: string;

  @ApiProperty({ example: 'Español' })
  name: string;
}
