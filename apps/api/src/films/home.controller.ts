import { Controller, Get, Header, Headers } from '@nestjs/common';
import {
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { LocalesService } from '../locales/locales.service.js';
import { HomeDto } from './film.dto.js';
import { FilmsService } from './films.service.js';

@ApiTags('home')
@Public()
@Controller('home')
export class HomeController {
  constructor(
    private readonly films: FilmsService,
    private readonly locales: LocalesService,
  ) {}

  @Get()
  @Header('Vary', 'Accept-Language')
  @ApiOperation({ summary: 'Get the rows of the home page' })
  @ApiHeader({ name: 'Accept-Language', required: false })
  @ApiOkResponse({ type: HomeDto })
  async findAll(
    @Headers('accept-language') acceptLanguage?: string,
  ): Promise<HomeDto> {
    const locale = await this.locales.resolve(acceptLanguage);

    return this.films.findHome(locale);
  }
}
