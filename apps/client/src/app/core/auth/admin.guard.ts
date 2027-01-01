import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * Opens the admin pages only to an admin. It avoids showing a useless panel, but
 * it protects nothing: that is up to the API.
 */
export const adminGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  const language = inject(TranslocoService).getActiveLang();

  return inject(AuthService)
    .getMe()
    .pipe(
      map(({ role }) =>
        role === 'admin' ? true : router.createUrlTree(['/', language]),
      ),
      // Also when the API fails: a blocked first visit would be a blank page.
      catchError(() =>
        of(
          router.createUrlTree(['/', language, 'login'], {
            queryParams: { returnUrl: state.url },
          }),
        ),
      ),
    );
};
