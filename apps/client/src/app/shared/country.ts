/** The API sends codes; the browser knows their names in every language. */
export function toCountryName(
  code: string,
  language: string,
): string | undefined {
  return new Intl.DisplayNames([language], { type: 'region' }).of(code);
}
