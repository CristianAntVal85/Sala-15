import { createHash } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { RefreshTokensService } from './../src/auth/refresh-tokens.service.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('Refresh tokens (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;
  let tokens: RefreshTokensService;
  let userId: string;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService, { strict: false });
    tokens = moduleRef.get(RefreshTokensService, { strict: false });
  });

  beforeEach(async () => {
    const user = await prisma.user.create({
      data: { email: 'ana@example.com' },
    });
    userId = user.id;
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    // Takes their refresh tokens along.
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  const find = (token: string) =>
    prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: createHash('sha256').update(token).digest('hex') },
    });

  // As if the token had been spent a while ago, past the margin.
  const ageSpent = async (token: string) => {
    const { id } = await find(token);
    await prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date(Date.now() - 11_000) },
    });
  };

  const expectRejected = (token: string) =>
    expect(tokens.rotate(token)).rejects.toMatchObject({
      status: 401,
      message: 'Invalid or expired session',
    });

  const expectThirtyDays = (expiresAt: Date) =>
    expect(
      Math.abs(expiresAt.getTime() - Date.now() - 30 * DAY_MS),
    ).toBeLessThan(60_000);

  it('stores only the hash of a new token, valid for 30 days', async () => {
    const token = await tokens.issue(userId, 'web');

    const row = await find(token);
    expect(row).toMatchObject({
      userId,
      platform: 'web',
      revokedAt: null,
      replacedById: null,
    });
    expect(JSON.stringify(row)).not.toContain(token);
    expectThirtyDays(row.expiresAt);
  });

  it('starts a new family on each login', async () => {
    const first = await find(await tokens.issue(userId, 'web'));
    const second = await find(await tokens.issue(userId, 'web'));

    expect(second.familyId).not.toBe(first.familyId);
  });

  it('swaps a token for another one of its family, with 30 more days', async () => {
    const first = await tokens.issue(userId, 'android');
    await prisma.refreshToken.updateMany({
      data: { expiresAt: new Date(Date.now() + DAY_MS) },
    });

    const { refreshToken: second, user } = await tokens.rotate(first);

    expect(user).toEqual({ id: userId, role: 'user' });
    expect(second).not.toBe(first);
    const [spent, live] = [await find(first), await find(second)];
    expect(spent.revokedAt).not.toBeNull();
    expect(spent.replacedById).toBe(live.id);
    expect(live).toMatchObject({
      userId,
      familyId: spent.familyId,
      platform: 'android',
      revokedAt: null,
    });
    expectThirtyDays(live.expiresAt);
  });

  it('returns the current role of the account', async () => {
    const token = await tokens.issue(userId, 'web');
    await prisma.user.update({
      where: { id: userId },
      data: { role: 'admin' },
    });

    const { user } = await tokens.rotate(token);

    expect(user.role).toBe('admin');
  });

  it('rejects an unknown or expired token', async () => {
    await expectRejected('unknown');

    const token = await tokens.issue(userId, 'web');
    await prisma.refreshToken.updateMany({ data: { expiresAt: new Date() } });
    await expectRejected(token);
  });

  it('revokes the whole family, and only it, when a spent token comes back', async () => {
    const otherDevice = await tokens.issue(userId, 'web');
    const first = await tokens.issue(userId, 'web');
    const { refreshToken: second } = await tokens.rotate(first);
    const { refreshToken: third } = await tokens.rotate(second);
    await ageSpent(first);

    await expectRejected(first);

    expect((await find(third)).revokedAt).not.toBeNull();
    await expectRejected(third);
    await tokens.rotate(otherDevice);
  });

  it('keeps the family alive when a token comes back within the margin', async () => {
    const first = await tokens.issue(userId, 'web');
    const { refreshToken: second } = await tokens.rotate(first);

    await expectRejected(first);

    await tokens.rotate(second);
  });

  it('gives a single successor when a token is used several times at once', async () => {
    const token = await tokens.issue(userId, 'web');

    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => tokens.rotate(token)),
    );

    const winners = results.filter((result) => result.status === 'fulfilled');
    expect(winners).toHaveLength(1);
    expect(await prisma.refreshToken.count()).toBe(2);
    await tokens.rotate(winners[0].value.refreshToken);
  });

  it('logs a theft once, without the token', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue();
    const first = await tokens.issue(userId, 'web');
    const { refreshToken: second } = await tokens.rotate(first);
    await expectRejected(first);
    expect(warn).not.toHaveBeenCalled();
    await ageSpent(first);

    await expectRejected(first);
    await expectRejected(first);

    const { familyId } = await find(first);
    expect(warn.mock.calls).toEqual([
      [
        `Spent refresh token reused: family ${familyId} of user ${userId} revoked`,
      ],
    ]);
    expect(JSON.stringify(warn.mock.calls)).not.toContain(second);
  });

  it('leaves no live token when a theft is detected during a rotation', async () => {
    const first = await tokens.issue(userId, 'web');
    const { refreshToken: second } = await tokens.rotate(first);
    await ageSpent(first);
    const { familyId } = await find(first);

    // Holds the lock of the family so that both calls queue in a known order:
    // the rotation goes first and the theft has to revoke what it creates.
    const { calls } = await prisma.$transaction(async (tx) => {
      const queued = (count: number) =>
        vi.waitFor(async () => {
          const [{ waiting }] = await tx.$queryRaw<[{ waiting: number }]>`
            SELECT count(*)::int AS waiting FROM pg_locks
            WHERE locktype = 'advisory' AND NOT granted`;
          expect(waiting).toBe(count);
        }, 2000);

      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${familyId}, 0))`;
      const rotation = tokens.rotate(second);
      await queued(1);
      const theft = tokens.rotate(first);
      await queued(2);

      return { calls: Promise.allSettled([rotation, theft]) };
    });

    expect((await calls).map(({ status }) => status)).toEqual([
      'fulfilled',
      'rejected',
    ]);
    expect(
      await prisma.refreshToken.count({ where: { revokedAt: null } }),
    ).toBe(0);
  });
});
