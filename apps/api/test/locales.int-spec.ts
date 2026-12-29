import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('Locales (integration)', () => {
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

  it('GET /api/v1/locales returns only the active locales', () => {
    return request(app.getHttpServer())
      .get('/api/v1/locales')
      .expect(200)
      .expect([{ code: 'es', name: 'Español' }]);
  });

  it('the migration loads the five locales', async () => {
    const prisma = app.get(PrismaService, { strict: false });

    await expect(
      prisma.locale.findMany({ orderBy: { code: 'asc' } }),
    ).resolves.toEqual([
      { code: 'ca', name: 'Català', active: false },
      { code: 'en', name: 'English', active: false },
      { code: 'es', name: 'Español', active: true },
      { code: 'eu', name: 'Euskara', active: false },
      { code: 'gl', name: 'Galego', active: false },
    ]);
  });
});
