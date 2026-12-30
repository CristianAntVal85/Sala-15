import { ApiProperty } from '@nestjs/swagger';
import type { CategoryResponse } from '@sala15/shared-types';

export class CategoryDto implements CategoryResponse {
  @ApiProperty({ example: 'opera-prima' })
  slug: string;

  @ApiProperty({ example: 'Opera Prima' })
  name: string;

  @ApiProperty({ example: 'Nuevos realizadores y primeros trabajos.' })
  description: string;
}
