import { Component, input, output } from '@angular/core';
import type { FilmCardResponse } from '@sala15/shared-types';
import { FilmCard } from '../film-card/film-card';
import { InView } from '../in-view/in-view';

/** A titled list of films that scrolls sideways. */
@Component({
  imports: [FilmCard, InView],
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
}
