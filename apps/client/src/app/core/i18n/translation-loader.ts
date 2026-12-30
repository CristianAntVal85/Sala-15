import { Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';

// One entry per language: each file becomes its own chunk, downloaded when used.
const TRANSLATIONS: Record<string, () => Promise<{ default: Translation }>> = {
  es: () => import('../../i18n/es.json'),
  en: () => import('../../i18n/en.json'),
  eu: () => import('../../i18n/eu.json'),
  ca: () => import('../../i18n/ca.json'),
  gl: () => import('../../i18n/gl.json'),
};

export const LANGUAGES = Object.keys(TRANSLATIONS);
export const DEFAULT_LANGUAGE = 'es';

@Injectable({ providedIn: 'root' })
export class TranslationLoader implements TranslocoLoader {
  getTranslation(language: string): Promise<Translation> {
    return TRANSLATIONS[language]().then((file) => file.default);
  }
}
