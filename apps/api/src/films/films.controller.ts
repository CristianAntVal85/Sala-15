import { Controller, Get, Header, Headers, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiHeader,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { ApiErrorDto } from '../common/api-error.dto.js';
import { LocalesService } from '../locales/locales.service.js';
import { FilmListQueryDto } from './film-list-query.dto.js';
import { FilmDetailDto, FilmPageDto } from './film.dto.js';
import { FilmsService } from './films.service.js';

@ApiTags('films')
@Public()
@Controller('films')
export class FilmsController {
  constructor(
    private readonly films: FilmsService,
    private readonly locales: LocalesService,
  ) {}

  @Get()
  @Header('Vary', 'Accept-Language')
  @ApiOperation({ summary: 'List the public films, newest first' })
  @ApiHeader({ name: 'Accept-Language', required: false })
  @ApiOkResponse({ type: FilmPageDto })
  @ApiBadRequestResponse({ type: ApiErrorDto })
  async findAll(
    @Query() query: FilmListQueryDto,
    @Headers('accept-language') acceptLanguage?: string,
  ): Promise<FilmPageDto> {
    const locale = await this.locales.resolve(acceptLanguage);

    return this.films.findPublicPage(query, locale);
  }

  @Get(':slug')
  @Header('Vary', 'Accept-Language')
  @ApiOperation({ summary: 'Get the record of a public film' })
  @ApiHeader({ name: 'Accept-Language', required: false })
  @ApiOkResponse({ type: FilmDetailDto })
  @ApiNotFoundResponse({
    description: 'The film does not exist or is not public',
    type: ApiErrorDto,
  })
  async findOne(
    @Param('slug') slug: string,
    @Headers('accept-language') acceptLanguage?: string,
  ): Promise<FilmDetailDto> {
    const locale = await this.locales.resolve(acceptLanguage);

    return this.films.findPublicBySlug(slug, locale);
  }
}
