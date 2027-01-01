import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { LoginThrottlerGuard } from './../src/auth/login-throttler.guard.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createAdmin } from './../src/users/create-admin.js';

const email = 'admin@example.com';
const password = 'correct horse battery';

describe('POST /api/v1/auth/login (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      // Logs in many times: the limit has its own test.
      .overrideGuard(LoginThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService, { strict: false });
  });

  beforeEach(async () => {
    await createAdmin(prisma, { email, password });
  });

  afterEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  const login = (body: object) =>
    request(app.getHttpServer()).post('/api/v1/auth/login').send(body);

  it('returns an access token that expires in 15 minutes', async () => {
    const response = await login({ email, password }).expect(200);

    expect(response.headers['cache-control']).toBe('no-store');
    expect(Object.keys(response.body)).toEqual(['accessToken']);
    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    const jwt = app.get(JwtService, { strict: false });
    const payload = await jwt.verifyAsync(response.body.accessToken);
    expect(payload).toMatchObject({ sub: user.id, role: 'admin' });
    expect(payload.exp - payload.iat).toBe(15 * 60);
    expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'role', 'sub']);
  });

  it('ignores the case and spaces of the email', async () => {
    await login({ email: ' Admin@Example.COM ', password }).expect(200);
  });

  it('answers the same to a wrong password, an unknown email and an anonymized account', async () => {
    await prisma.user.create({
      data: { email: 'gone@example.com', passwordHash: null },
    });
    const expected = {
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid email or password',
    };

    for (const body of [
      { email, password: 'wrong horse battery' },
      { email: 'nobody@example.com', password },
      { email: 'gone@example.com', password },
    ]) {
      await login(body).expect(401).expect(expected);
    }
  });

  it.each([
    [{}],
    [{ email, password: '' }],
    [{ email: 'not-an-email', password }],
    [{ email, password: 'a'.repeat(1025) }],
  ])('rejects the malformed body %j', async (body) => {
    await login(body).expect(400);
  });
});
