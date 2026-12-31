import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { HomeResponse } from '@sala15/shared-types';
import { Observable } from 'rxjs';

/** Public catalog of the API. */
@Injectable({ providedIn: 'root' })
export class FilmsService {
  private readonly http = inject(HttpClient);

  getHome(): Observable<HomeResponse> {
    return this.http.get<HomeResponse>('/api/v1/home');
  }
}
