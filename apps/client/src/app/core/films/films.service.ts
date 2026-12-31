import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type {
  DirectorDetailResponse,
  CategoryResponse,
  CursorPage,
  FilmCardResponse,
  FilmDetailResponse,
  GenreResponse,
  HomeResponse,
} from '@sala15/shared-types';
import { Observable } from 'rxjs';

export interface FilmQuery {
  category?: string;
  genre?: string;
  q?: string;
  cursor?: string;
}

/** Public catalog of the API. */
@Injectable({ providedIn: 'root' })
export class FilmsService {
  private readonly http = inject(HttpClient);

  getHome(): Observable<HomeResponse> {
    return this.http.get<HomeResponse>('/api/v1/home');
  }

  getFilm(slug: string): Observable<FilmDetailResponse> {
    // The slug comes from the address bar.
    return this.http.get<FilmDetailResponse>(
      `/api/v1/films/${encodeURIComponent(slug)}`,
    );
  }

  getCategories(): Observable<CategoryResponse[]> {
    return this.http.get<CategoryResponse[]>('/api/v1/categories');
  }

  getGenres(): Observable<GenreResponse[]> {
    return this.http.get<GenreResponse[]>('/api/v1/genres');
  }

  /** One batch, newest first: the first one, or the one after the cursor. */
  getFilms(query: FilmQuery): Observable<CursorPage<FilmCardResponse>> {
    return this.http.get<CursorPage<FilmCardResponse>>('/api/v1/films', {
      params: { ...query },
    });
  }

  getDirector(slug: string): Observable<DirectorDetailResponse> {
    return this.http.get<DirectorDetailResponse>(
      `/api/v1/directors/${encodeURIComponent(slug)}`,
    );
  }
}
