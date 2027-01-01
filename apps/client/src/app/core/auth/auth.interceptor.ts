import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, of, switchMap, throwError } from 'rxjs';
import { AuthService, isUnauthorized } from './auth.service';

const withToken = (request: HttpRequest<unknown>, token?: string) =>
  token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

/** Sends the access token to our API and renews it when it has expired. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  // The auth routes use the cookie, and their 401 is not an expired token.
  if (
    !request.url.startsWith('/api/') ||
    request.url.startsWith('/api/v1/auth/')
  ) {
    return next(request);
  }
  const auth = inject(AuthService);
  const sent = auth.accessToken;
  const session = auth.session;

  return next(withToken(request, sent)).pipe(
    catchError((error) => {
      // Never repeated in another session: it would run as another account.
      if (!isUnauthorized(error) || auth.session !== session) {
        return throwError(() => error);
      }
      // Another request may have renewed it while this one was on its way.
      const current = auth.accessToken;
      const renewed =
        current && current !== sent ? of(current) : auth.refresh();

      return renewed.pipe(
        switchMap((token) =>
          auth.session === session
            ? next(withToken(request, token))
            : throwError(() => error),
        ),
      );
    }),
  );
};
