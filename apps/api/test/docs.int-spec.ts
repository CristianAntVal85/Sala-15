import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('API docs (integration)', () => {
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

  it('serves the Swagger UI at /api/docs', () => {
    return request(app.getHttpServer())
      .get('/api/docs')
      .expect(200)
      .expect('Content-Type', /html/);
  });

  it('describes the health endpoint in the OpenAPI document', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);

    expect(response.body.paths).toHaveProperty('/api/v1/health');
  });

  it.each([
    ['health', 'HealthDto', ['status']],
    ['locales', 'LocaleDto', ['code', 'name']],
    ['categories', 'CategoryDto', ['slug', 'name', 'description']],
    ['genres', 'GenreDto', ['slug', 'name']],
  ])('describes the fields that /%s returns', async (path, dto, fields) => {
    const { body } = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const { schema } =
      body.paths[`/api/v1/${path}`].get.responses['200'].content[
        'application/json'
      ];

    // Lists carry the reference in "items".
    expect((schema.items ?? schema).$ref).toBe(`#/components/schemas/${dto}`);
    expect(Object.keys(body.components.schemas[dto].properties)).toEqual(
      fields,
    );
  });
});
