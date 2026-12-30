import { DOCUMENT, inject } from '@angular/core';
import {
  CanActivateFn,
  PRIMARY_OUTLET,
  RedirectFunction,
  Router,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { map } from 'rxjs';
import { BrowserLanguageService } from '../platform/browser-language.service';
import { ActiveLocalesService } from './active-locales.service';
import { DEFAULT_LANGUAGE } from './translation-loader';

/** Sends `/` to the first browser language that is active. */
export const redirectToPreferredLocale: RedirectFunction = () => {
  const preferred = inject(BrowserLanguageService).languages();

  return inject(ActiveLocalesService)
    .codes()
    .pipe(
      map((active) => {
        const match = preferred
          .map((language) => language.split('-')[0].toLowerCase())
          .find((language) => active.includes(language));
        return `/${match ?? DEFAULT_LANGUAGE}`;
      }),
    );
};

/** The same page of `url` in another language. */
export function urlInLanguage(
  router: Router,
  url: string,
  language: string,
): UrlTree {
  const tree = router.parseUrl(url);
  tree.root.children[PRIMARY_OUTLET].segments[0] = new UrlSegment(language, {});
  return tree;
}

/** Activates the language of the URL, or shows the same page in Spanish. */
export const localeGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const transloco = inject(TranslocoService);
  const document = inject(DOCUMENT);
  const locale = route.paramMap.get('locale') ?? '';

  return inject(ActiveLocalesService)
    .codes()
    .pipe(
      map((active) => {
        if (!active.includes(locale)) {
          return urlInLanguage(router, state.url, DEFAULT_LANGUAGE);
        }
        transloco.setActiveLang(locale);
        document.documentElement.lang = locale;
        return true;
      }),
    );
};
