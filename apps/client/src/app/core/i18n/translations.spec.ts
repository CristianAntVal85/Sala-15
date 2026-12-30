import ca from '../../i18n/ca.json';
import en from '../../i18n/en.json';
import es from '../../i18n/es.json';
import eu from '../../i18n/eu.json';
import gl from '../../i18n/gl.json';

const keysOf = (node: object, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'object'
      ? keysOf(value, `${prefix}${key}.`)
      : [prefix + key],
  );

describe('Translation files', () => {
  it.each(Object.entries({ en, eu, ca, gl }))(
    '%s has no key missing from the Spanish reference',
    (_, translation) => {
      const reference = keysOf(es);

      expect(
        keysOf(translation).filter((key) => !reference.includes(key)),
      ).toEqual([]);
    },
  );
});
