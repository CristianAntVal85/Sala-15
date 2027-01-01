import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import type { Platform } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthenticatedUser } from './authenticated-user.js';
import { judgeRefreshToken } from './refresh-token-rules.js';

// Each rotation starts the count again, so it only runs out without use.
export const REFRESH_TOKEN_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

export interface Rotation {
  refreshToken: string;
  user: AuthenticatedUser;
}

// A fast hash is enough: unlike a password, a random token cannot be guessed.
const hash = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class RefreshTokensService {
  private readonly logger = new Logger(RefreshTokensService.name);

  constructor(private readonly prisma: PrismaService) {}

  // Starts a family: one per login.
  async issue(userId: string, platform: Platform): Promise<string> {
    const { token } = await this.create(this.prisma, {
      userId,
      platform,
      familyId: randomUUID(),
    });

    return token;
  }

  async rotate(refreshToken: string): Promise<Rotation> {
    const rotation = await this.prisma.$transaction((tx) =>
      this.rotateIn(tx, hash(refreshToken)),
    );
    // Thrown out here: inside, it would undo the revocation of the family.
    if (!rotation) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    return rotation;
  }

  // Ends the session of the token, even if that token was already spent.
  async revoke(refreshToken: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const found = await tx.refreshToken.findUnique({
        where: { tokenHash: hash(refreshToken) },
      });
      if (!found) {
        return;
      }

      await this.lockFamily(tx, found.familyId);
      await this.revokeFamily(tx, found.familyId, new Date());
    });
  }

  private async rotateIn(
    tx: Prisma.TransactionClient,
    tokenHash: string,
  ): Promise<Rotation | null> {
    const found = await tx.refreshToken.findUnique({ where: { tokenHash } });
    if (!found) {
      return null;
    }

    const { familyId } = found;
    await this.lockFamily(tx, familyId);
    // Read again: it may have changed while waiting for the lock.
    const current = await tx.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, role: true } } },
    });
    if (!current) {
      return null;
    }

    const now = new Date();
    const verdict = judgeRefreshToken(current, now);
    if (verdict === 'stolen') {
      const count = await this.revokeFamily(tx, familyId, now);
      // Only the first time: the family may come back already revoked.
      if (count > 0) {
        this.logger.warn(
          `Spent refresh token reused: family ${familyId} of user ${current.userId} revoked`,
        );
      }
    }
    if (verdict !== 'valid') {
      return null;
    }

    const { user, userId, platform } = current;
    const next = await this.create(tx, { userId, platform, familyId });
    await tx.refreshToken.update({
      where: { tokenHash },
      data: { revokedAt: now, replacedById: next.id },
    });

    return { refreshToken: next.token, user };
  }

  // One change at a time per family, until the transaction ends. Without it, a
  // rotation could add a live token to a family that is being revoked.
  private async lockFamily(
    tx: Prisma.TransactionClient,
    familyId: string,
  ): Promise<void> {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${familyId}, 0))`;
  }

  // Call it with the family locked. Returns how many tokens were still live.
  private async revokeFamily(
    tx: Prisma.TransactionClient,
    familyId: string,
    revokedAt: Date,
  ): Promise<number> {
    const { count } = await tx.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt },
    });

    return count;
  }

  private async create(
    db: Prisma.TransactionClient,
    data: { userId: string; platform: Platform; familyId: string },
  ): Promise<{ id: string; token: string }> {
    const token = randomBytes(32).toString('base64url');
    const { id } = await db.refreshToken.create({
      data: {
        ...data,
        tokenHash: hash(token),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_LIFETIME_MS),
      },
      select: { id: true },
    });

    return { id, token };
  }
}
