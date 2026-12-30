import { isDevMode } from '@angular/core';
import { provideTransloco } from '@jsverse/transloco';
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  TranslationLoader,
} from './translation-loader';

export function provideI18n() {
  return provideTransloco({
    config: {
      availableLangs: LANGUAGES,
      defaultLang: DEFAULT_LANGUAGE,
      // A key without translation shows its Spanish text.
      fallbackLang: DEFAULT_LANGUAGE,
      missingHandler: { useFallbackTranslation: true },
      reRenderOnLangChange: true,
      prodMode: !isDevMode(),
    },
    loader: TranslationLoader,
  });
}
