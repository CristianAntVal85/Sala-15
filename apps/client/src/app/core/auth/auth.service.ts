import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import type { LoginResponse, Me } from '@sala15/shared-types';
import {
  finalize,
  map,
  Observable,
  retry,
  shareReplay,
  tap,
  throwError,
  timer,
} from 'rxjs';

/** Time for the browser to store the cookie that another tab received. */
export const REFRESH_RETRY_DELAY_MS = 300;

export const isUnauthorized = (error: unknown) =>
  error instanceof HttpErrorResponse && error.status === 401;

/**
 * Session of the user. The access token lives only in memory; the refresh token
 * is in a cookie that JavaScript cannot see.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private token?: string;
  private refreshing?: Observable<string>;
  private sessionNumber = 0;
  private readonly currentAccount = signal<Me | null>(null);

  /** The last account that `getMe` read in this session. */
  readonly account = this.currentAccount.asReadonly();

  get accessToken(): string | undefined {
    return this.token;
  }

  /** Changes with each login and logout, but not when the token is renewed. */
  get session(): number {
    return this.sessionNumber;
  }

  login(credentials: { email: string; password: string }): Observable<void> {
    return this.http
      .post<LoginResponse>('/api/v1/auth/login', credentials)
      .pipe(map(({ accessToken }) => this.startOver(accessToken)));
  }

  logout(): Observable<void> {
    return this.http
      .post('/api/v1/auth/logout', null)
      .pipe(map(() => this.startOver()));
  }

  /** The account of the session, as the API knows it now. */
  getMe(): Observable<Me> {
    const session = this.sessionNumber;

    return this.http.get<Me>('/api/v1/me').pipe(
      tap((me) => {
        if (this.sessionNumber === session) {
          this.currentAccount.set(me);
        }
      }),
    );
  }

  /** Gets a new access token. Calls made meanwhile share the same renewal. */
  refresh(): Observable<string> {
    if (this.refreshing) {
      return this.refreshing;
    }

    const refreshing: Observable<string> = this.http
      .post<LoginResponse>('/api/v1/auth/refresh', null, { keepalive: true })
      .pipe(
        // Another tab may have renewed at the same time: its cookie is ours too.
        retry({
          count: 1,
          delay: (error) =>
            isUnauthorized(error)
              ? timer(REFRESH_RETRY_DELAY_MS)
              : throwError(() => error),
        }),
        map(({ accessToken }) => accessToken),
        tap({
          next: (token) => this.settle(refreshing, token),
          error: (error) =>
            // Any other failure says nothing about the session.
            this.settle(
              refreshing,
              isUnauthorized(error) ? undefined : this.token,
            ),
        }),
        finalize(() => {
          if (this.refreshing === refreshing) {
            this.refreshing = undefined;
          }
        }),
        // Goes on without subscribers, and `keepalive` even without the page:
        // cutting it could lose the new cookie, and using the old one again looks
        // like a theft to the API.
        shareReplay(1),
      );
    this.refreshing = refreshing;

    return refreshing;
  }

  private settle(refreshing: Observable<string>, token?: string): void {
    // A login or logout in the meantime has the last word.
    if (this.refreshing === refreshing) {
      this.token = token;
    }
  }

  private startOver(token?: string): void {
    this.token = token;
    this.refreshing = undefined;
    this.sessionNumber++;
    this.currentAccount.set(null);
  }
}
