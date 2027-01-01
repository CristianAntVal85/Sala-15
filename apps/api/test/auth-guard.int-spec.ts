import { Controller, Get, INestApplication } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { Roles } from './../src/auth/roles.decorator.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createAdmin } from './../src/users/create-admin.js';

const email = 'admin@example.com';

// Exists only here: no real route is limited by role yet.
@Controller('probe')
class ProbeController {
  @Get('admin')
  @Roles('admin')
  adminOnly(): { ok: boolean } {
    return { ok: true };
  }
}

describe('Access control (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwt: JwtService;
  let adminId: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ProbeController],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService, { strict: false });
    jwt = app.get(JwtService, { strict: false });
  });

  beforeEach(async () => {
    await createAdmin(prisma, { email, password: 'correct horse battery' });
    const admin = await prisma.user.findUniqueOrThrow({ where: { email } });
    adminId = admin.id;
  });

  afterEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  const token = (role = 'admin', options?: JwtSignOptions) =>
    jwt.signAsync({ sub: adminId, role }, options);

  const get = (path: string, authorization?: string) => {
    const call = request(app.getHttpServer()).get(`/api/v1${path}`);

    return authorization ? call.set('Authorization', authorization) : call;
  };

  const unauthorized = {
    statusCode: 401,
    error: 'Unauthorized',
    message: 'Missing or invalid access token',
  };

  it('returns the account of the token from GET /me', async () => {
    const response = await get('/me', `Bearer ${await token()}`).expect(200);

    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      id: adminId,
      email,
      name: null,
      role: 'admin',
    });
  });

  it('rejects a missing, malformed, expired or foreign token', async () => {
    const unsigned = [{ alg: 'none' }, { sub: adminId, role: 'admin' }]
      .map((part) => Buffer.from(JSON.stringify(part)).toString('base64url'))
      .join('.');

    for (const authorization of [
      undefined,
      await token(),
      `Basic ${await token()}`,
      'Bearer not-a-token',
      `Bearer ${unsigned}.`,
      `Bearer ${await token('admin', { expiresIn: -10 })}`,
      `Bearer ${await token('admin', { secret: 'x'.repeat(32) })}`,
    ]) {
      await get('/me', authorization).expect(401).expect(unauthorized);
    }
  });

  it('rejects a signed token without expiry or without a valid account id', async () => {
    // Signed with the real secret, but not the way login signs.
    const forger = new JwtService({ secret: process.env.JWT_SECRET });
    const expiresIn = '15m';

    for (const forged of [
      await forger.signAsync({ sub: adminId, role: 'admin' }),
      await forger.signAsync({ role: 'admin' }, { expiresIn }),
      await forger.signAsync(
        { sub: 'not-an-id', role: 'admin' },
        { expiresIn },
      ),
    ]) {
      await get('/me', `Bearer ${forged}`).expect(401).expect(unauthorized);
      await get('/probe/admin', `Bearer ${forged}`).expect(401);
    }
  });

  it('rejects the token of a deleted or anonymized account', async () => {
    const authorization = `Bearer ${await token()}`;

    await prisma.user.update({
      where: { id: adminId },
      data: { anonymizedAt: new Date() },
    });
    await get('/me', authorization).expect(401);

    await prisma.user.delete({ where: { id: adminId } });
    await get('/me', authorization).expect(401);
  });

  it('lets only the listed role into a limited route', async () => {
    await get('/probe/admin').expect(401);
    await get('/probe/admin', `Bearer ${await token('user')}`).expect(403);
    await get('/probe/admin', `Bearer ${await token('admin')}`).expect(200);
  });

  it('keeps the public routes open', async () => {
    for (const path of [
      '/health',
      '/locales',
      '/categories',
      '/genres',
      '/films',
      '/home',
    ]) {
      await get(path).expect(200);
    }
    // Unknown slugs: 404, not 401, shows the guard let them through.
    await get('/films/unknown').expect(404);
    await get('/directors/unknown').expect(404);
  });
});
