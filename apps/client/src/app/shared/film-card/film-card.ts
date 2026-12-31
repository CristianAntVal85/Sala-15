import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import type { FilmCardResponse } from '@sala15/shared-types';
import { toMinutes } from '../duration';

/** Poster and basic data of a film, linking to its page. */
@Component({
  imports: [RouterLink, TranslocoPipe],
  selector: 'app-film-card',
  templateUrl: './film-card.html',
  styleUrl: './film-card.scss',
})
export class FilmCard {
  readonly film = input.required<FilmCardResponse>();
  readonly locale = input.required<string>();

  protected readonly minutes = computed(() =>
    toMinutes(this.film().durationSeconds),
  );
}
