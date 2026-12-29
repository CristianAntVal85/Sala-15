import { Controller, Get, Header, Headers } from '@nestjs/common';
import {
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { CategoryResponse } from '@sala15/shared-types';
import { LocalesService } from '../locales/locales.service.js';
import { pickTranslation } from '../locales/resolve-locale.js';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly locales: LocalesService,
  ) {}

  @Get()
  // The same URL answers differently per language: caches must know.
  @Header('Vary', 'Accept-Language')
  @ApiOperation({ summary: 'List the editorial categories' })
  @ApiHeader({ name: 'Accept-Language', required: false })
  @ApiOkResponse({ description: 'The categories, in home page order' })
  async findAll(
    @Headers('accept-language') acceptLanguage?: string,
  ): Promise<CategoryResponse[]> {
    const locale = await this.locales.resolve(acceptLanguage);
    const categories = await this.prisma.category.findMany({
      include: { translations: true },
      orderBy: { sortOrder: 'asc' },
    });

    return categories.map(({ slug, translations }) => {
      const translation = pickTranslation(translations, locale);

      // The Spanish translation is mandatory; the fallbacks only satisfy the types.
      return {
        slug,
        name: translation?.name ?? slug,
        description: translation?.description ?? '',
      };
    });
  }
}
