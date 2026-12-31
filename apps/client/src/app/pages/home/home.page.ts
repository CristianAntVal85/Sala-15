import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonContent } from '@ionic/angular';
import type { HomeRowResponse } from '@sala15/shared-types';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { FilmsService } from '../../core/films/films.service';
import { FilmRow } from '../../shared/film-row/film-row';

type HomeState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; rows: HomeRowResponse[] };

const LOADING: HomeState = { status: 'loading' };

@Component({
  imports: [FilmRow, IonContent, TranslocoPipe],
  selector: 'app-home',
  templateUrl: './home.page.html',
})
export class HomePage {
  private readonly films = inject(FilmsService);
  private readonly transloco = inject(TranslocoService);

  protected readonly language = toSignal(this.transloco.langChanges$, {
    requireSync: true,
  });

  // The API translates the films, so a new language means asking again.
  protected readonly state = toSignal(
    this.transloco.langChanges$.pipe(
      // Cancels the request of the previous language.
      switchMap(() =>
        this.films.getHome().pipe(
          map(({ rows }): HomeState => ({ status: 'ready', rows })),
          startWith(LOADING),
          // Inside switchMap: an error must not end the language stream.
          catchError(() => of<HomeState>({ status: 'error' })),
        ),
      ),
    ),
    { initialValue: LOADING },
  );
}
