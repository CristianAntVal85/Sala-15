import { Controller, Get, Header, Headers } from '@nestjs/common';
import {
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { LocalesService } from '../locales/locales.service.js';
import { pickTranslation } from '../locales/resolve-locale.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { GenreDto } from './genre.dto.js';

@ApiTags('genres')
@Public()
@Controller('genres')
export class GenresController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly locales: LocalesService,
  ) {}

  @Get()
  @Header('Vary', 'Accept-Language')
  @ApiOperation({ summary: 'List the genres' })
  @ApiHeader({ name: 'Accept-Language', required: false })
  @ApiOkResponse({
    description: 'The genres, sorted by name',
    type: [GenreDto],
  })
  async findAll(
    @Headers('accept-language') acceptLanguage?: string,
  ): Promise<GenreDto[]> {
    const locale = await this.locales.resolve(acceptLanguage);
    const genres = await this.prisma.genre.findMany({
      include: { translations: true },
    });

    // Sorted here and not in the database: the name depends on the fallback.
    return genres
      .map(({ slug, translations }) => ({
        slug,
        name: pickTranslation(translations, locale)?.name ?? slug,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }
}
