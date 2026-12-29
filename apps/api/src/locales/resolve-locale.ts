export const DEFAULT_LOCALE = 'es';

// Accept-Language looks like "eu-ES,eu;q=0.9,en;q=0.8": q is the preference, 1 if absent.
function parseRange(range: string): { language: string; quality: number } {
  const [tag, ...params] = range.split(';').map((part) => part.trim());
  const q = params.find((param) => param.startsWith('q='));

  return {
    // Only the base language matters: "en-US" is "en".
    language: tag.toLowerCase().split('-')[0],
    quality: q ? Number(q.slice(2)) : 1,
  };
}

export function resolveLocale(
  acceptLanguage: string | undefined,
  activeLocales: readonly string[],
): string {
  const preferred = (acceptLanguage ?? '')
    .split(',')
    .map(parseRange)
    // Drops refused (q=0) and malformed (NaN) entries.
    .filter(({ quality }) => quality > 0)
    // The sort is stable, so ties keep the order of the header.
    .sort((a, b) => b.quality - a.quality)
    .find(({ language }) => activeLocales.includes(language));

  return preferred?.language ?? DEFAULT_LOCALE;
}

export function pickTranslation<T extends { locale: string }>(
  translations: readonly T[],
  locale: string,
): T | undefined {
  const find = (code: string) => translations.find((t) => t.locale === code);

  return find(locale) ?? find(DEFAULT_LOCALE);
}
