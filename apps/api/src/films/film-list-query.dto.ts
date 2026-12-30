import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CursorQueryDto } from '../common/cursor-query.dto.js';

export class FilmListQueryDto extends CursorQueryDto {
  @ApiPropertyOptional({ description: 'Category slug', example: 'opera-prima' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Genre slug', example: 'accion' })
  @IsOptional()
  @IsString()
  genre?: string;
}
