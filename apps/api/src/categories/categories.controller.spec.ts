import type { LocalesService } from '../locales/locales.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { CategoriesController } from './categories.controller.js';

const translation = (locale: string, name: string) => ({
  locale,
  name,
  description: `${name} description`,
});

const rows = [
  {
    slug: 'opera-prima',
    translations: [
      translation('es', 'Opera Prima'),
      translation('en', 'Debut'),
    ],
  },
  {
    slug: 'experimental-ia',
    translations: [translation('es', 'Experimental IA')],
  },
];

describe('CategoriesController', () => {
  it('translates to the resolved locale and falls back to Spanish', async () => {
    const controller = new CategoriesController(
      {
        category: { findMany: () => Promise.resolve(rows) },
      } as unknown as PrismaService,
      { resolve: () => Promise.resolve('en') } as unknown as LocalesService,
    );

    await expect(controller.findAll('en')).resolves.toEqual([
      {
        slug: 'opera-prima',
        name: 'Debut',
        description: 'Debut description',
      },
      {
        slug: 'experimental-ia',
        name: 'Experimental IA',
        description: 'Experimental IA description',
      },
    ]);
  });
});
