import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonContent } from '@ionic/angular';
import type { DirectorDetailResponse } from '@sala15/shared-types';
import { catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { FilmsService } from '../../core/films/films.service';
import { toCountryName } from '../../shared/country';
import { FilmCard } from '../../shared/film-card/film-card';

type DirectorState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'error' }
  | { status: 'ready'; director: DirectorDetailResponse };

const LOADING: DirectorState = { status: 'loading' };

@Component({
  imports: [FilmCard, IonContent, TranslocoPipe],
  selector: 'app-director',
  templateUrl: './director.page.html',
  styleUrl: './director.page.scss',
})
export class DirectorPage {
  private readonly films = inject(FilmsService);
  private readonly transloco = inject(TranslocoService);

  protected readonly language = toSignal(this.transloco.langChanges$, {
    requireSync: true,
  });

  // A new slug or a new language means asking again.
  protected readonly state = toSignal(
    combineLatest([
      inject(ActivatedRoute).paramMap,
      this.transloco.langChanges$,
    ]).pipe(
      switchMap(([params]) =>
        this.films.getDirector(params.get('slug') ?? '').pipe(
          map((director): DirectorState => ({ status: 'ready', director })),
          startWith(LOADING),
          catchError((error: HttpErrorResponse) =>
            of<DirectorState>({
              status: error.status === 404 ? 'notFound' : 'error',
            }),
          ),
        ),
      ),
    ),
    { initialValue: LOADING },
  );

  protected readonly toCountryName = toCountryName;
}
