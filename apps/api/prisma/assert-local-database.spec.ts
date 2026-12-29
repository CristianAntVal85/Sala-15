import { assertLocalDatabase } from './assert-local-database.js';

describe('assertLocalDatabase', () => {
  it.each(['localhost:5433', '127.0.0.1:5432', '[::1]:5432'])(
    'accepts a database on %s',
    (host) => {
      expect(() =>
        assertLocalDatabase(`postgresql://u:p@${host}/sala15`),
      ).not.toThrow();
    },
  );

  it.each([
    ['another host', 'postgresql://u:p@postgres:5432/sala15'],
    ['a look-alike host', 'postgresql://u:p@localhost.example.com/sala15'],
    [
      'a host overridden in the query',
      'postgresql://u:p@localhost/sala15?host=db.example.com',
    ],
    ['an unreadable URL', 'not a url'],
    ['no URL at all', undefined],
  ])('rejects %s', (_case, url) => {
    expect(() => assertLocalDatabase(url)).toThrow(/only runs against a local/);
  });

  it('does not leak the password in the error', () => {
    expect(() =>
      assertLocalDatabase('postgresql://u:s3cret@db.example.com/sala15'),
    ).toThrow(expect.not.stringContaining('s3cret') as unknown as string);
  });
});
