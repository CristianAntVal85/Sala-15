import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonButton, IonContent } from '@ionic/angular';
import type { FilmDetailResponse } from '@sala15/shared-types';
import { catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { FilmsService } from '../../core/films/films.service';
import { toMinutes } from '../../shared/duration';

type FilmState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'error' }
  | { status: 'ready'; film: FilmDetailResponse };

const LOADING: FilmState = { status: 'loading' };

@Component({
  imports: [IonButton, IonContent, RouterLink, TranslocoPipe],
  selector: 'app-film',
  templateUrl: './film.page.html',
  styleUrl: './film.page.scss',
})
export class FilmPage {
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
        this.films.getFilm(params.get('slug') ?? '').pipe(
          map((film): FilmState => ({ status: 'ready', film })),
          startWith(LOADING),
          catchError((error: HttpErrorResponse) =>
            of<FilmState>({
              status: error.status === 404 ? 'notFound' : 'error',
            }),
          ),
        ),
      ),
    ),
    { initialValue: LOADING },
  );

  // The API sends codes; the browser knows their names in every language.
  private readonly regions = computed(
    () => new Intl.DisplayNames([this.language()], { type: 'region' }),
  );
  private readonly languages = computed(
    () => new Intl.DisplayNames([this.language()], { type: 'language' }),
  );

  protected readonly toMinutes = toMinutes;

  protected countryName(code: string): string | undefined {
    return this.regions().of(code);
  }

  protected languageName(code: string): string | undefined {
    return this.languages().of(code);
  }
}
