import { hasValidGenres, isPublic, publicFilmFilter } from './film-rules.js';

const now = new Date('2026-12-29T12:00:00.000Z');
const later = new Date(now.getTime() + 1);
const earlier = new Date(now.getTime() - 1);

describe('isPublic', () => {
  it.each([
    ['published in the past', earlier],
    ['published right now', now],
  ])('shows a film %s', (_, publishedAt) => {
    expect(isPublic({ status: 'published', publishedAt }, now)).toBe(true);
  });

  it.each([
    ['scheduled for later', later],
    ['without a publication date', null],
  ])('hides a published film %s', (_, publishedAt) => {
    expect(isPublic({ status: 'published', publishedAt }, now)).toBe(false);
  });

  it.each([
    'draft',
    'processing',
    'failed',
    'ready',
    'in_review',
    'rejected',
    'archived',
  ] as const)('hides a %s film, even with a past date', (status) => {
    expect(isPublic({ status, publishedAt: earlier }, now)).toBe(false);
  });
});

describe('publicFilmFilter', () => {
  it('asks the database for the same films', () => {
    expect(publicFilmFilter(now)).toEqual({
      status: 'published',
      publishedAt: { lte: now },
    });
  });
});

describe('hasValidGenres', () => {
  it.each([
    [['drama']],
    [['drama', 'comedy']],
    [['drama', 'comedy', 'action']],
  ])('accepts %j', (genres) => {
    expect(hasValidGenres(genres)).toBe(true);
  });

  it.each([
    [[]],
    [['drama', 'comedy', 'action', 'horror']],
    [['drama', 'drama']],
  ])('rejects %j', (genres) => {
    expect(hasValidGenres(genres)).toBe(false);
  });
});
