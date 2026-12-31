import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { IonContent } from '@ionic/angular';
import type {
  CursorPage,
  FilmCardResponse,
  HomeRowResponse,
} from '@sala15/shared-types';
import {
  catchError,
  EMPTY,
  finalize,
  map,
  of,
  skip,
  startWith,
  switchMap,
  takeUntil,
} from 'rxjs';
import { FilmsService } from '../../core/films/films.service';
import { FilmRow } from '../../shared/film-row/film-row';

type HomeState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; rows: HomeRowResponse[] };

const LOADING: HomeState = { status: 'loading' };

const rowKey = ({ type, slug }: HomeRowResponse) => `${type}:${slug ?? ''}`;

@Component({
  imports: [FilmRow, IonContent, TranslocoPipe],
  selector: 'app-home',
  templateUrl: './home.page.html',
})
export class HomePage {
  private readonly films = inject(FilmsService);
  private readonly transloco = inject(TranslocoService);
  private readonly destroyRef = inject(DestroyRef);
  /** Rows with a batch on its way. */
  private readonly pending = new Set<string>();

  protected readonly rowKey = rowKey;
  protected readonly language = toSignal(this.transloco.langChanges$, {
    requireSync: true,
  });
  protected readonly state = signal<HomeState>(LOADING);

  constructor() {
    // The API translates the films, so a new language means asking again.
    this.transloco.langChanges$
      .pipe(
        // Cancels the request of the previous language.
        switchMap(() =>
          this.films.getHome().pipe(
            map(({ rows }): HomeState => ({ status: 'ready', rows })),
            startWith(LOADING),
            // Inside switchMap: an error must not end the language stream.
            catchError(() => of<HomeState>({ status: 'error' })),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((state) => this.state.set(state));
  }

  protected loadMore(row: HomeRowResponse): void {
    const key = rowKey(row);
    const { type, slug, nextCursor: cursor } = row;
    if (!cursor || this.pending.has(key)) {
      return;
    }
    this.pending.add(key);
    // Category and genre rows filter by their slug; newest has no filter.
    const filter =
      type === 'category' || type === 'genre' ? { [type]: slug } : {};

    this.films
      .getFilms({ ...filter, cursor })
      .pipe(
        // The films are kept: reaching the end again retries.
        catchError(() => EMPTY),
        // A batch of the previous language must not reach the new rows.
        takeUntil(this.transloco.langChanges$.pipe(skip(1))),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pending.delete(key)),
      )
      .subscribe((page) => this.append(key, page));
  }

  private append(key: string, page: CursorPage<FilmCardResponse>): void {
    this.state.update((state) =>
      state.status !== 'ready'
        ? state
        : {
            status: 'ready',
            rows: state.rows.map((row) =>
              rowKey(row) === key
                ? {
                    ...row,
                    items: [...row.items, ...page.items],
                    nextCursor: page.nextCursor,
                  }
                : row,
            ),
          },
    );
  }
}
