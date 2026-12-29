import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('Genres (integration)', () => {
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

  it('GET /api/v1/genres returns the initial genres sorted by name', () => {
    return request(app.getHttpServer())
      .get('/api/v1/genres')
      .expect(200)
      .expect('Vary', /Accept-Language/)
      .expect([
        { slug: 'accion', name: 'Acción' },
        { slug: 'animacion', name: 'Animación' },
        { slug: 'comedia', name: 'Comedia' },
        { slug: 'documental', name: 'Documental' },
        { slug: 'drama', name: 'Drama' },
        { slug: 'social', name: 'Social' },
        { slug: 'terror', name: 'Terror' },
      ]);
  });
});
