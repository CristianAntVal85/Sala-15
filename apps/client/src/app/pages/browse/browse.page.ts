import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonContent } from '@ionic/angular';
import type { FilmCardResponse } from '@sala15/shared-types';
import { catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { FilmsService } from '../../core/films/films.service';
import { FilmCard } from '../../shared/film-card/film-card';

type FilmsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; films: FilmCardResponse[] };

const LOADING: FilmsState = { status: 'loading' };

@Component({
  imports: [FilmCard, IonContent, TranslocoPipe],
  selector: 'app-browse',
  templateUrl: './browse.page.html',
  styleUrl: './browse.page.scss',
})
export class BrowsePage {
  private readonly films = inject(FilmsService);
  private readonly transloco = inject(TranslocoService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly language = toSignal(this.transloco.langChanges$, {
    requireSync: true,
  });

  // The URL holds the filters: the selects write it and the page reads it.
  // Ionic's outlet delivers them after the component is created, so no
  // requireSync here.
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: convertToParamMap({}),
  });
  protected readonly category = computed(() => this.params().get('category'));
  protected readonly genre = computed(() => this.params().get('genre'));

  // A filter list that fails stays empty: the films are still useful.
  protected readonly categories = toSignal(
    this.transloco.langChanges$.pipe(
      switchMap(() =>
        this.films.getCategories().pipe(catchError(() => of([]))),
      ),
    ),
    { initialValue: [] },
  );
  protected readonly genres = toSignal(
    this.transloco.langChanges$.pipe(
      switchMap(() => this.films.getGenres().pipe(catchError(() => of([])))),
    ),
    { initialValue: [] },
  );

  protected readonly state = toSignal(
    combineLatest([this.route.queryParamMap, this.transloco.langChanges$]).pipe(
      // Cancels the request of the previous filters or language.
      switchMap(([params]) => {
        const category = params.get('category');
        const genre = params.get('genre');

        return this.films
          .getFilms({
            ...(category && { category }),
            ...(genre && { genre }),
          })
          .pipe(
            map(({ items }): FilmsState => ({ status: 'ready', films: items })),
            startWith(LOADING),
            catchError(() => of<FilmsState>({ status: 'error' })),
          );
      }),
    ),
    { initialValue: LOADING },
  );

  protected filter(name: 'category' | 'genre', slug: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [name]: slug || null },
      queryParamsHandling: 'merge',
    });
  }
}
