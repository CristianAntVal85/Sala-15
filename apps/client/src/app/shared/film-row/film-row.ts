import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { FilmCardResponse } from '@sala15/shared-types';
import { VisibilityService } from '../../core/platform/visibility.service';
import { FilmCard } from '../film-card/film-card';

/** A titled list of films that scrolls sideways. */
@Component({
  imports: [FilmCard],
  selector: 'app-film-row',
  templateUrl: './film-row.html',
  styleUrl: './film-row.scss',
})
export class FilmRow {
  readonly heading = input.required<string>();
  readonly films = input.required<FilmCardResponse[]>();
  readonly locale = input.required<string>();
  /** The last film came into view: a good moment to add more. */
  readonly endReached = output<void>();

  private readonly end = viewChild.required<ElementRef<Element>>('end');

  constructor() {
    const visibility = inject(VisibilityService);

    afterRenderEffect((onCleanup) => {
      // Watching again after new films reports an end that never left the view.
      this.films();
      const watch = visibility
        .visible(this.end().nativeElement)
        .subscribe(() => this.endReached.emit());
      onCleanup(() => watch.unsubscribe());
    });
  }
}
