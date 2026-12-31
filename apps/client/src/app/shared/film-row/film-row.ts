import { Component, input } from '@angular/core';
import type { FilmCardResponse } from '@sala15/shared-types';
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
}
