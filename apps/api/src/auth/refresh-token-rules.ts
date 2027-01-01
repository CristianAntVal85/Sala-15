// Two tabs can send the same token at once: that is not a theft.
const REUSE_MARGIN_MS = 10 * 1000;

interface RefreshTokenState {
  expiresAt: Date;
  revokedAt: Date | null;
  replacedById: string | null;
}

export type RefreshTokenVerdict = 'valid' | 'rejected' | 'stolen';

export function judgeRefreshToken(
  { expiresAt, revokedAt, replacedById }: RefreshTokenState,
  now: Date,
): RefreshTokenVerdict {
  if (!revokedAt) {
    return expiresAt > now ? 'valid' : 'rejected';
  }

  const isSpent = replacedById !== null;
  const isPastMargin = now.getTime() - revokedAt.getTime() >= REUSE_MARGIN_MS;

  return isSpent && isPastMargin ? 'stolen' : 'rejected';
}
