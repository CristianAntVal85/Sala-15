import { Logger, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createAdmin } from './../src/users/create-admin.js';

const credentials = {
  email: 'admin@example.com',
  password: 'correct horse battery',
};
const wrong = { ...credentials, password: 'wrong horse battery' };
const tooMany = {
  statusCode: 429,
  error: 'Too Many Requests',
  message: 'Too many login attempts, try again later',
};

describe('Login attempt limit (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  // A new app each time: the counters live in memory.
  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService, { strict: false });
    await createAdmin(prisma, credentials);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await prisma.user.deleteMany();
    await app.close();
  });

  // The header is what our proxies add: the test connects from a private address.
  const login = (body: object, forwardedFor = '203.0.113.5') =>
    request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('X-Forwarded-For', forwardedFor)
      .send(body);

  const exhaust = async (forwardedFor?: string) => {
    for (let attempt = 0; attempt < 5; attempt++) {
      await login(wrong, forwardedFor).expect(401);
    }
  };

  it('answers 429 from the sixth attempt, even with the right password', async () => {
    await exhaust();

    const response = await login(credentials).expect(429).expect(tooMany);

    const retryAfter = Number(response.headers['retry-after']);
    expect(retryAfter).toBeGreaterThan(0);
    // The block never outlasts the window of a minute.
    expect(retryAfter).toBeLessThanOrEqual(60);
    expect(response.headers).not.toHaveProperty('set-cookie');
    expect(await prisma.refreshToken.count()).toBe(0);
  });

  it('also counts successful and malformed attempts', async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      await login(credentials).expect(200);
    }
    await login({}).expect(400);

    await login(credentials).expect(429);
  });

  it('counts each visitor apart', async () => {
    await exhaust('203.0.113.5');

    await login(credentials, '198.51.100.7').expect(200);
  });

  it('ignores the addresses a visitor adds to the header', async () => {
    // Our proxies append the real address after whatever the visitor sent.
    for (let attempt = 0; attempt < 5; attempt++) {
      await login(wrong, `192.0.2.${attempt}, 203.0.113.5, 10.0.0.2`).expect(
        401,
      );
    }

    await login(wrong, '192.0.2.99, 203.0.113.5, 10.0.0.2').expect(429);
  });

  it('does not limit the other routes', async () => {
    await exhaust();

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('X-Forwarded-For', '203.0.113.5')
      .expect(204);
  });

  it('logs each blocked attempt with the address only', async () => {
    await exhaust();
    const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue();

    await login(credentials).expect(429);
    await login(wrong).expect(429);

    expect(warn.mock.calls).toEqual([
      ['Blocked login attempt from 203.0.113.5'],
      ['Blocked login attempt from 203.0.113.5'],
    ]);
  });

  it('logs each failed attempt without the email or the password', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue();
    await login(credentials).expect(200);
    expect(warn).not.toHaveBeenCalled();

    await login(wrong).expect(401);
    await login({ ...wrong, email: 'nobody@example.com' }).expect(401);

    expect(warn.mock.calls).toEqual([
      ['Failed login attempt from 203.0.113.5'],
      ['Failed login attempt from 203.0.113.5'],
    ]);
  });
});
