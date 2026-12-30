import { ApiProperty } from '@nestjs/swagger';
import type { DirectorDetailResponse } from '@sala15/shared-types';
import { FilmCardDto } from '../films/film.dto.js';

export class DirectorDetailDto implements DirectorDetailResponse {
  @ApiProperty({ example: 'laia-puig' })
  slug: string;

  @ApiProperty({ example: 'Laia Puig' })
  name: string;

  @ApiProperty({ description: 'Empty when there is none' })
  bio: string;

  @ApiProperty({ type: String, nullable: true })
  photoUrl: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'ES' })
  country: string | null;

  @ApiProperty({ type: String, nullable: true })
  website: string | null;

  @ApiProperty({ type: [FilmCardDto] })
  films: FilmCardDto[];
}
