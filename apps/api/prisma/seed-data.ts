// Fictitious catalogue for local development. Never loaded in production.
import type { PrismaClient } from '../src/generated/prisma/client.js';

const OWNER_EMAIL = 'seed@sala15.local';

const DIRECTORS = [
  {
    slug: 'ane-etxeberria',
    name: 'Ane Etxeberria',
    bio: 'Cineasta interesada en las historias pequeñas de pueblos pequeños.',
  },
  {
    slug: 'brais-castro',
    name: 'Brais Castro',
    bio: 'Animador y montador. Dibuja antes de escribir.',
  },
  {
    slug: 'laia-puig',
    name: 'Laia Puig',
    bio: 'Documentalista. Filma oficios que están desapareciendo.',
  },
];

interface SeedFilm {
  slug: string;
  category: string;
  director: string;
  genres: string[];
  year: number;
  minutes: number;
  es: { title: string; synopsis: string };
  en?: { title: string; synopsis: string };
  featured?: number; // position in "destacados"
}

const FILMS: SeedFilm[] = [
  {
    slug: 'la-ultima-estacion',
    category: 'cortometrajes',
    director: 'ane-etxeberria',
    genres: ['drama'],
    year: 2026,
    minutes: 14,
    es: {
      title: 'La última estación',
      synopsis: 'El jefe de una estación sin trenes espera su jubilación.',
    },
    en: {
      title: 'The Last Station',
      synopsis: 'The master of a station with no trains awaits retirement.',
    },
    featured: 1,
  },
  {
    slug: 'canicas',
    category: 'opera-prima',
    director: 'brais-castro',
    genres: ['animacion', 'comedia'],
    year: 2025,
    minutes: 7,
    es: {
      title: 'Canicas',
      synopsis: 'Dos hermanos se disputan una canica que no existe.',
    },
    en: {
      title: 'Marbles',
      synopsis: 'Two siblings fight over a marble that does not exist.',
    },
    featured: 2,
  },
  {
    slug: 'la-redera',
    category: 'cortometrajes',
    director: 'laia-puig',
    genres: ['documental', 'social'],
    year: 2024,
    minutes: 19,
    es: {
      title: 'La redera',
      synopsis: 'Una mujer cose las redes de un puerto que se vacía.',
    },
    featured: 3,
  },
  {
    slug: 'turno-de-noche',
    category: 'escuelas-de-cine',
    director: 'ane-etxeberria',
    genres: ['terror'],
    year: 2026,
    minutes: 11,
    es: {
      title: 'Turno de noche',
      synopsis: 'En la lavandería del hospital alguien dobla sábanas de más.',
    },
  },
  {
    slug: 'sueno-sintetico',
    category: 'experimental-ia',
    director: 'brais-castro',
    genres: ['animacion'],
    year: 2026,
    minutes: 4,
    es: {
      title: 'Sueño sintético',
      synopsis: 'Imágenes generadas intentan recordar una infancia ajena.',
    },
  },
  {
    slug: 'mudanza',
    category: 'opera-prima',
    director: 'laia-puig',
    genres: ['comedia', 'drama'],
    year: 2025,
    minutes: 12,
    es: {
      title: 'Mudanza',
      synopsis: 'Un piso, un sofá y una pareja que ya no lo es.',
    },
  },
  {
    slug: 'persecucion-en-bici',
    category: 'escuelas-de-cine',
    director: 'brais-castro',
    genres: ['accion', 'comedia'],
    year: 2024,
    minutes: 9,
    es: {
      title: 'Persecución en bici',
      synopsis: 'Un repartidor cruza la ciudad detrás de su propia bicicleta.',
    },
  },
  {
    slug: 'el-faro-apagado',
    category: 'cortometrajes',
    director: 'ane-etxeberria',
    genres: ['drama', 'terror'],
    year: 2025,
    minutes: 16,
    es: {
      title: 'El faro apagado',
      synopsis: 'La farera se niega a marcharse cuando automatizan la luz.',
    },
  },
];

// Inline filler poster: no file to serve and no external service to call.
function placeholderPoster(title: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><rect width="400" height="600" fill="#2d3142"/><text x="200" y="300" fill="#fff" font-family="sans-serif" font-size="28" text-anchor="middle">${title}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// Safe to run again: existing rows are left as they are.
export async function seedDevData(prisma: PrismaClient): Promise<void> {
  const owner = await prisma.user.upsert({
    where: { email: OWNER_EMAIL },
    update: {},
    // No password: this account cannot log in.
    create: { email: OWNER_EMAIL, name: 'Seed', role: 'admin' },
  });

  for (const { slug, name, bio } of DIRECTORS) {
    await prisma.director.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        name,
        translations: { create: { locale: 'es', bio } },
      },
    });
  }

  const featured = await prisma.tag.upsert({
    where: { type_slug: { type: 'collection', slug: 'destacados' } },
    update: {},
    create: {
      type: 'collection',
      slug: 'destacados',
      translations: { create: { locale: 'es', name: 'Destacados' } },
    },
  });

  for (const [index, film] of FILMS.entries()) {
    await prisma.film.upsert({
      where: { slug: film.slug },
      update: {},
      create: {
        slug: film.slug,
        year: film.year,
        durationSeconds: film.minutes * 60,
        country: 'ES',
        originalLanguage: 'es',
        posterUrl: placeholderPoster(film.es.title),
        status: 'published',
        // One day apart, so "newest first" has a stable order.
        publishedAt: new Date(Date.UTC(2026, 0, index + 1)),
        category: { connect: { slug: film.category } },
        owner: { connect: { id: owner.id } },
        translations: {
          create: [
            { locale: 'es', ...film.es },
            ...(film.en ? [{ locale: 'en', ...film.en }] : []),
          ],
        },
        directors: {
          create: { director: { connect: { slug: film.director } } },
        },
        genres: {
          create: film.genres.map((genre) => ({
            genre: { connect: { slug: genre } },
          })),
        },
        ...(film.featured && {
          tags: {
            create: {
              position: film.featured,
              tag: { connect: { id: featured.id } },
            },
          },
        }),
      },
    });
  }
}
