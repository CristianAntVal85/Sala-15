import {
  Component,
  computed,
  DestroyRef,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonContent } from '@ionic/angular';
import type { FilmCardResponse } from '@sala15/shared-types';
import {
  catchError,
  combineLatest,
  EMPTY,
  finalize,
  map,
  of,
  startWith,
  Subject,
  switchMap,
  takeUntil,
  tap,
  timer,
} from 'rxjs';
import { FilmQuery, FilmsService } from '../../core/films/films.service';
import { FilmCard } from '../../shared/film-card/film-card';
import { InView } from '../../shared/in-view/in-view';

type FilmsState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready';
      films: FilmCardResponse[];
      // What the next batch needs.
      filter: FilmQuery;
      nextCursor: string | null;
    };

const LOADING: FilmsState = { status: 'loading' };
const SEARCH_DELAY_MS = 300;

@Component({
  imports: [FilmCard, InView, IonContent, TranslocoPipe],
  selector: 'app-browse',
  templateUrl: './browse.page.html',
  styleUrl: './browse.page.scss',
})
export class BrowsePage {
  private readonly films = inject(FilmsService);
  private readonly transloco = inject(TranslocoService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  /** The list starts over: a batch on its way is no longer wanted. */
  private readonly restarted = new Subject<void>();
  private loadingMore = false;
  /** What is being searched for; null drops a pending search. */
  private readonly search = new Subject<string | null>();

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

  // What the box shows. The URL holds it trimmed, so an equal text is left
  // as typed: rewriting it would eat the space between two words.
  protected readonly typed = linkedSignal<string, string>({
    source: () => this.params().get('q') ?? '',
    computation: (query, previous) =>
      previous?.value.trim() === query ? previous.value : query,
  });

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

  protected readonly state = signal<FilmsState>(LOADING);

  constructor() {
    combineLatest([this.route.queryParamMap, this.transloco.langChanges$])
      .pipe(
        tap(() => this.restarted.next()),
        // Cancels the request of the previous filters or language.
        switchMap(([params]) => {
          const category = params.get('category');
          const genre = params.get('genre');
          const q = params.get('q');
          const filter: FilmQuery = {
            ...(category && { category }),
            ...(genre && { genre }),
            ...(q && { q }),
          };

          return this.films.getFilms(filter).pipe(
            map(({ items, nextCursor }): FilmsState => ({
              status: 'ready',
              films: items,
              filter,
              nextCursor,
            })),
            startWith(LOADING),
            catchError(() => of<FilmsState>({ status: 'error' })),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((state) => this.state.set(state));

    this.search
      .pipe(
        // Each keystroke starts the wait again.
        switchMap((text) =>
          text === null
            ? EMPTY
            : timer(SEARCH_DELAY_MS).pipe(map(() => text.trim())),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((q) => {
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { q: q || null },
          queryParamsHandling: 'merge',
          // Going back leaves the catalog, not the previous search.
          replaceUrl: true,
        });
      });
  }

  /** Ionic keeps a left page alive: a pending search would pull back to it. */
  ionViewWillLeave(): void {
    this.search.next(null);
  }

  protected type(text: string): void {
    this.typed.set(text);
    this.search.next(text);
  }

  protected loadMore(): void {
    const view = this.state();
    if (view.status !== 'ready' || !view.nextCursor || this.loadingMore) {
      return;
    }
    this.loadingMore = true;

    this.films
      .getFilms({ ...view.filter, cursor: view.nextCursor })
      .pipe(
        // The films are kept: reaching the end again retries.
        catchError(() => EMPTY),
        takeUntil(this.restarted),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.loadingMore = false)),
      )
      .subscribe(({ items, nextCursor }) =>
        this.state.set({
          ...view,
          films: [...view.films, ...items],
          nextCursor,
        }),
      );
  }

  protected filter(name: 'category' | 'genre', slug: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [name]: slug || null },
      queryParamsHandling: 'merge',
    });
  }
}
