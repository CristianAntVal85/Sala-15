import { createHash } from 'node:crypto';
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

const credentials = {
  email: 'admin@example.com',
  password: 'correct horse battery',
};
const invalidSession = {
  statusCode: 401,
  error: 'Unauthorized',
  message: 'Invalid or expired session',
};

describe('Web session (integration)', () => {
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
    await createAdmin(prisma, credentials);
  });

  afterEach(async () => {
    // Takes their refresh tokens along.
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  const post = (path: string, cookie?: string) => {
    const call = request(app.getHttpServer()).post(`/api/v1/auth/${path}`);
    return cookie === undefined ? call : call.set('Cookie', cookie);
  };

  // The only cookie of an answer, split into "name=value" and attributes.
  const readCookie = (response: request.Response) => {
    const cookies = response.get('Set-Cookie') ?? [];
    expect(cookies).toHaveLength(1);
    const [pair, ...attributes] = cookies[0].split('; ');
    return { pair, attributes };
  };

  const login = async () =>
    readCookie(await post('login').send(credentials).expect(200)).pair;

  const liveTokens = () =>
    prisma.refreshToken.count({ where: { revokedAt: null } });

  const expectSessionCookie = (attributes: string[]) =>
    expect(
      attributes
        .filter((attribute) => !attribute.startsWith('Expires='))
        .sort(),
    ).toEqual([
      'HttpOnly',
      `Max-Age=${30 * 24 * 60 * 60}`,
      'Path=/api/v1/auth',
      'SameSite=Strict',
      'Secure',
    ]);

  describe('POST /api/v1/auth/login', () => {
    it('sends the refresh token only in a protected cookie', async () => {
      const response = await post('login').send(credentials).expect(200);

      const { pair, attributes } = readCookie(response);
      expectSessionCookie(attributes);
      const [name, token] = pair.split('=');
      expect(name).toBe('refresh_token');
      expect(JSON.stringify(response.body)).not.toContain(token);
      const row = await prisma.refreshToken.findUniqueOrThrow({
        where: { tokenHash: createHash('sha256').update(token).digest('hex') },
      });
      expect(row.platform).toBe('web');
    });

    it('opens no session when the password is wrong', async () => {
      const response = await post('login')
        .send({ ...credentials, password: 'wrong horse battery' })
        .expect(401);

      expect(response.headers).not.toHaveProperty('set-cookie');
      expect(await prisma.refreshToken.count()).toBe(0);
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('gives a new access token, with the current role, and a new cookie', async () => {
      const first = await login();
      const user = await prisma.user.update({
        where: { email: credentials.email },
        data: { role: 'creator' },
      });

      const response = await post('refresh', first).expect(200);

      expect(response.headers['cache-control']).toBe('no-store');
      expect(Object.keys(response.body)).toEqual(['accessToken']);
      const jwt = app.get(JwtService, { strict: false });
      const payload = await jwt.verifyAsync(response.body.accessToken);
      expect(payload).toMatchObject({ sub: user.id, role: 'creator' });
      const { pair: second, attributes } = readCookie(response);
      expectSessionCookie(attributes);
      expect(second).not.toBe(first);
      await post('refresh', second).expect(200);
    });

    it('finds its cookie among others', async () => {
      const cookie = await login();

      await post('refresh', `a=1; ${cookie}; b=2`).expect(200);
    });

    it.each([
      ['no cookie', undefined],
      ['an empty cookie', 'refresh_token='],
      ['an unknown token', 'refresh_token=unknown'],
      ['a malformed value', 'refresh_token=j:{"a":1}%'],
      ['a cookie with a similar name', 'old_refresh_token=unknown'],
    ])('answers 401 to %s', async (_case, cookie) => {
      await post('refresh', cookie).expect(401).expect(invalidSession);
    });

    it('does not touch the cookie when it rejects a spent token', async () => {
      const first = await login();
      const { pair: second } = readCookie(
        await post('refresh', first).expect(200),
      );

      const response = await post('refresh', first)
        .expect(401)
        .expect(invalidSession);

      // Another tab may have just received the good one.
      expect(response.headers).not.toHaveProperty('set-cookie');
      await post('refresh', second).expect(200);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('ends this session, and only this one, and deletes the cookie', async () => {
      const otherDevice = await login();
      const cookie = await login();

      const response = await post('logout', cookie).expect(204);

      const { pair, attributes } = readCookie(response);
      expect(pair).toBe('refresh_token=');
      // The browser only deletes it when the path is the same.
      expect(attributes).toContain('Path=/api/v1/auth');
      expect(attributes).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');
      await post('refresh', cookie).expect(401);
      await post('refresh', otherDevice).expect(200);
    });

    it('ends the session even with a token that was already spent', async () => {
      const first = await login();
      await post('refresh', first).expect(200);

      await post('logout', first).expect(204);

      expect(await liveTokens()).toBe(0);
    });

    it.each([
      ['no cookie', undefined],
      ['an unknown token', 'refresh_token=unknown'],
    ])('answers the same to %s', async (_case, cookie) => {
      const response = await post('logout', cookie).expect(204);

      expect(readCookie(response).pair).toBe('refresh_token=');
    });

    it('leaves no live token when it waits for a rotation', async () => {
      const cookie = await login();
      const { familyId } = await prisma.refreshToken.findFirstOrThrow();

      // Holds the lock of the family so that both calls queue in a known
      // order: the logout has to revoke what the rotation creates.
      const { calls } = await prisma.$transaction(async (tx) => {
        const queued = (count: number) =>
          vi.waitFor(async () => {
            const [{ waiting }] = await tx.$queryRaw<[{ waiting: number }]>`
              SELECT count(*)::int AS waiting FROM pg_locks
              WHERE locktype = 'advisory' AND NOT granted`;
            expect(waiting).toBe(count);
          }, 2000);

        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${familyId}, 0))`;
        // Supertest sends the request when something waits for it.
        const rotation = post('refresh', cookie).then(({ status }) => status);
        await queued(1);
        const logout = post('logout', cookie).then(({ status }) => status);
        await queued(2);

        return { calls: Promise.all([rotation, logout]) };
      });

      expect(await calls).toEqual([200, 204]);
      expect(await liveTokens()).toBe(0);
    });
  });
});
