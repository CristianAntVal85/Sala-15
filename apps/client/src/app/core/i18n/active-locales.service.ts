import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { LocaleResponse } from '@sala15/shared-types';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { DEFAULT_LANGUAGE, LANGUAGES } from './translation-loader';

@Injectable({ providedIn: 'root' })
export class ActiveLocalesService {
  private readonly http = inject(HttpClient);
  private cached?: string[];

  /** The active locales that have a translation file. */
  codes(): Observable<string[]> {
    if (this.cached) {
      return of(this.cached);
    }
    return this.http.get<LocaleResponse[]>('/api/v1/locales').pipe(
      map((locales) =>
        locales
          .map((locale) => locale.code)
          .filter((code) => LANGUAGES.includes(code)),
      ),
      tap((codes) => (this.cached = codes)),
      // Not cached: the next navigation asks again.
      catchError(() => of([DEFAULT_LANGUAGE])),
    );
  }
}
