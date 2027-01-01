import {
  Controller,
  Get,
  Header,
  Headers,
  NotFoundException,
  Param,
} from '@nestjs/common';
import {
  ApiHeader,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { ApiErrorDto } from '../common/api-error.dto.js';
import { publicFilmFilter } from '../films/film-rules.js';
import { FilmsService } from '../films/films.service.js';
import { LocalesService } from '../locales/locales.service.js';
import { pickTranslation } from '../locales/resolve-locale.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DirectorDetailDto } from './director.dto.js';

@ApiTags('directors')
@Public()
@Controller('directors')
export class DirectorsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly locales: LocalesService,
    private readonly films: FilmsService,
  ) {}

  @Get(':slug')
  @Header('Vary', 'Accept-Language')
  @ApiOperation({ summary: 'Get the record of a director' })
  @ApiHeader({ name: 'Accept-Language', required: false })
  @ApiOkResponse({ type: DirectorDetailDto })
  @ApiNotFoundResponse({
    description: 'The director does not exist or has no public films',
    type: ApiErrorDto,
  })
  async findOne(
    @Param('slug') slug: string,
    @Headers('accept-language') acceptLanguage?: string,
  ): Promise<DirectorDetailDto> {
    const locale = await this.locales.resolve(acceptLanguage);
    const publicFilm = publicFilmFilter(new Date());
    // Without public films there is no page: it would give a premiere away.
    const director = await this.prisma.director.findFirst({
      where: { slug, films: { some: { film: publicFilm } } },
      include: {
        translations: true,
        films: {
          where: { film: publicFilm },
          orderBy: [{ film: { publishedAt: 'desc' } }, { filmId: 'desc' }],
          include: { film: { include: { translations: true } } },
        },
      },
    });

    if (!director) {
      throw new NotFoundException('Director not found');
    }

    return {
      slug: director.slug,
      name: director.name,
      bio: pickTranslation(director.translations, locale)?.bio ?? '',
      photoUrl: director.photoUrl,
      country: director.country,
      website: director.website,
      films: director.films.map(({ film }) => this.films.toCard(film, locale)),
    };
  }
}
