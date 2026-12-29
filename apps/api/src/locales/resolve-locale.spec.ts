import { pickTranslation, resolveLocale } from './resolve-locale.js';

const active = ['es', 'en', 'eu'];

describe('resolveLocale', () => {
  it.each([
    ['the only language asked for', 'en', 'en'],
    ['the one with the highest quality', 'en;q=0.5,eu;q=0.9', 'eu'],
    ['the first one when qualities tie', 'eu,en', 'eu'],
    ['the base language of a regional tag', 'en-US', 'en'],
    ['regardless of case and spaces', ' EN-gb ; q=0.8 ', 'en'],
    ['the next one when the first is not active', 'fr,en;q=0.8', 'en'],
    ['not one refused with q=0', 'en;q=0,eu;q=0.1', 'eu'],
    ['the default when nothing is active', 'fr,de;q=0.9', 'es'],
    ['the default for a wildcard', '*', 'es'],
    ['the default for an empty header', '', 'es'],
    ['the default for a malformed quality', 'en;q=abc', 'es'],
  ])('picks %s', (_case, header, expected) => {
    expect(resolveLocale(header, active)).toBe(expected);
  });

  it('picks the default when there is no header', () => {
    expect(resolveLocale(undefined, active)).toBe('es');
  });
});

describe('pickTranslation', () => {
  const es = { locale: 'es', name: 'Comedia' };
  const en = { locale: 'en', name: 'Comedy' };

  it('returns the translation of the requested locale', () => {
    expect(pickTranslation([es, en], 'en')).toBe(en);
  });

  it('falls back to Spanish when the requested one is missing', () => {
    expect(pickTranslation([es, en], 'eu')).toBe(es);
  });

  it('returns undefined when there is no usable translation', () => {
    expect(pickTranslation([en], 'eu')).toBeUndefined();
  });
});
