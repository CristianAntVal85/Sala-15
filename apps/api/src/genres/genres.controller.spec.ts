import type { LocalesService } from '../locales/locales.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { GenresController } from './genres.controller.js';

const rows = [
  {
    slug: 'accion',
    translations: [
      { locale: 'es', name: 'Acción' },
      { locale: 'en', name: 'Thrills' },
    ],
  },
  { slug: 'drama', translations: [{ locale: 'es', name: 'Drama' }] },
];

describe('GenresController', () => {
  it('sorts by the displayed name, with Spanish as fallback', async () => {
    const controller = new GenresController(
      {
        genre: { findMany: () => Promise.resolve(rows) },
      } as unknown as PrismaService,
      { resolve: () => Promise.resolve('en') } as unknown as LocalesService,
    );

    await expect(controller.findAll('en')).resolves.toEqual([
      { slug: 'drama', name: 'Drama' },
      { slug: 'accion', name: 'Thrills' },
    ]);
  });
});
