import { ApiProperty } from '@nestjs/swagger';
import type { GenreResponse } from '@sala15/shared-types';

export class GenreDto implements GenreResponse {
  @ApiProperty({ example: 'drama' })
  slug: string;

  @ApiProperty({ example: 'Drama' })
  name: string;
}
