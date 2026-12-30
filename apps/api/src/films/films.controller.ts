import { Controller, Get, Header, Headers, Param } from '@nestjs/common';
import {
  ApiHeader,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrorDto } from '../common/api-error.dto.js';
import { LocalesService } from '../locales/locales.service.js';
import { FilmDetailDto } from './film.dto.js';
import { FilmsService } from './films.service.js';

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(
    private readonly films: FilmsService,
    private readonly locales: LocalesService,
  ) {}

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
