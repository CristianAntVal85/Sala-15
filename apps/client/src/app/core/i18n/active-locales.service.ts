import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { LocaleResponse } from '@sala15/shared-types';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { DEFAULT_LANGUAGE, LANGUAGES } from './translation-loader';

@Injectable({ providedIn: 'root' })
export class ActiveLocalesService {
  private readonly http = inject(HttpClient);
  private cached?: LocaleResponse[];

  /** The active locales that have a translation file. */
  locales(): Observable<LocaleResponse[]> {
    if (this.cached) {
      return of(this.cached);
    }
    return this.http.get<LocaleResponse[]>('/api/v1/locales').pipe(
      map((locales) =>
        locales.filter((locale) => LANGUAGES.includes(locale.code)),
      ),
      tap((locales) => (this.cached = locales)),
      // Not cached: the next navigation asks again.
      catchError(() => of([{ code: DEFAULT_LANGUAGE, name: 'Español' }])),
    );
  }

  codes(): Observable<string[]> {
    return this.locales().pipe(
      map((locales) => locales.map((locale) => locale.code)),
    );
  }
}
