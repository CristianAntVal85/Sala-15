import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('Categories (integration)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/v1/categories returns the four categories in order, in Spanish', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/categories')
      // English is not active yet, so Spanish is served.
      .set('Accept-Language', 'en')
      .expect(200)
      .expect('Vary', /Accept-Language/);

    expect(response.body).toEqual([
      {
        slug: 'cortometrajes',
        name: 'Cortometrajes',
        description: 'Realizadores con al menos un cortometraje anterior.',
      },
      {
        slug: 'opera-prima',
        name: 'Opera Prima',
        description: 'Nuevos realizadores y primeros trabajos.',
      },
      {
        slug: 'escuelas-de-cine',
        name: 'Escuelas de cine',
        description: 'Trabajos producidos en el ámbito académico.',
      },
      {
        slug: 'experimental-ia',
        name: 'Experimental IA',
        description: 'Trabajos realizados con inteligencia artificial.',
      },
    ]);
  });
});
