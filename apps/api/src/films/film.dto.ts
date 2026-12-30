import { ApiProperty } from '@nestjs/swagger';
import type {
  CursorPage,
  FilmCardResponse,
  FilmDetailResponse,
  FilmDirectorResponse,
  SubtitleResponse,
  TaxonomyRef,
} from '@sala15/shared-types';

export class TaxonomyRefDto implements TaxonomyRef {
  @ApiProperty({ example: 'drama' })
  slug: string;

  @ApiProperty({ example: 'Drama' })
  name: string;
}

export class FilmDirectorDto implements FilmDirectorResponse {
  @ApiProperty({ example: 'laia-puig' })
  slug: string;

  @ApiProperty({ example: 'Laia Puig' })
  name: string;

  @ApiProperty({ enum: ['director', 'codirector'] })
  role: 'director' | 'codirector';
}

export class SubtitleDto implements SubtitleResponse {
  @ApiProperty({ example: 'en' })
  locale: string;

  @ApiProperty({ example: 'English' })
  name: string;
}

export class FilmCardDto implements FilmCardResponse {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'la-redera' })
  slug: string;

  @ApiProperty({ example: 'La redera' })
  title: string;

  @ApiProperty({ example: 2024 })
  year: number;

  @ApiProperty({ type: 'integer', nullable: true, example: 1140 })
  durationSeconds: number | null;

  @ApiProperty({ type: String, nullable: true })
  posterUrl: string | null;

  @ApiProperty()
  isFree: boolean;
}

export class FilmPageDto implements CursorPage<FilmCardResponse> {
  @ApiProperty({ type: [FilmCardDto] })
  items: FilmCardDto[];

  @ApiProperty({ type: String, nullable: true })
  nextCursor: string | null;
}

export class FilmDetailDto implements FilmDetailResponse {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'la-redera' })
  slug: string;

  @ApiProperty({ example: 'La redera' })
  title: string;

  @ApiProperty()
  synopsis: string;

  @ApiProperty({ example: 2024 })
  year: number;

  @ApiProperty({ type: 'integer', nullable: true, example: 1140 })
  durationSeconds: number | null;

  @ApiProperty({ type: String, nullable: true, example: 'ES' })
  country: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'es' })
  originalLanguage: string | null;

  @ApiProperty()
  hasDialogue: boolean;

  @ApiProperty({ type: String, nullable: true, example: '+12' })
  ageRating: string | null;

  @ApiProperty({ type: String, nullable: true })
  posterUrl: string | null;

  @ApiProperty({ type: String, nullable: true })
  backdropUrl: string | null;

  @ApiProperty()
  isFree: boolean;

  @ApiProperty({ type: TaxonomyRefDto })
  category: TaxonomyRefDto;

  @ApiProperty({ type: [TaxonomyRefDto] })
  genres: TaxonomyRefDto[];

  @ApiProperty({ type: [FilmDirectorDto] })
  directors: FilmDirectorDto[];

  @ApiProperty({ type: [SubtitleDto] })
  subtitles: SubtitleDto[];
}
