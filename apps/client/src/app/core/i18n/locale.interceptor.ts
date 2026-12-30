import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

/** Asks our API for content in the language of the URL, not the browser's. */
export const localeInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) {
    return next(request);
  }
  const language = inject(TranslocoService).getActiveLang();

  return next(request.clone({ setHeaders: { 'Accept-Language': language } }));
};
