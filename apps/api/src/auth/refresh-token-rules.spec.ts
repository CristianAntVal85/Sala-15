import { judgeRefreshToken } from './refresh-token-rules.js';

const now = new Date('2027-01-01T12:00:00Z');
const secondsFromNow = (seconds: number) =>
  new Date(now.getTime() + seconds * 1000);

const live = {
  expiresAt: secondsFromNow(60),
  revokedAt: null,
  replacedById: null,
};
const spent = (secondsAgo: number) => ({
  ...live,
  revokedAt: secondsFromNow(-secondsAgo),
  replacedById: 'next-token',
});

describe('judgeRefreshToken', () => {
  it('accepts a live token', () => {
    expect(judgeRefreshToken(live, now)).toBe('valid');
  });

  it('rejects a token from the moment it expires', () => {
    expect(judgeRefreshToken({ ...live, expiresAt: now }, now)).toBe(
      'rejected',
    );
  });

  it('only rejects a token spent less than 10 seconds ago', () => {
    expect(judgeRefreshToken(spent(0), now)).toBe('rejected');
    expect(judgeRefreshToken(spent(9.999), now)).toBe('rejected');
  });

  it('takes a token spent 10 seconds ago or more as stolen', () => {
    expect(judgeRefreshToken(spent(10), now)).toBe('stolen');
  });

  it('only rejects a token revoked without being spent', () => {
    expect(
      judgeRefreshToken({ ...live, revokedAt: secondsFromNow(-60) }, now),
    ).toBe('rejected');
  });
});
