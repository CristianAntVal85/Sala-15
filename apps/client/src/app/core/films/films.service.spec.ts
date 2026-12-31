import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { HomeResponse } from '@sala15/shared-types';
import { FilmsService } from './films.service';

describe('FilmsService', () => {
  let service: FilmsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FilmsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should ask the API for the home rows', () => {
    let response: HomeResponse | undefined;

    service.getHome().subscribe((home) => (response = home));
    const request = http.expectOne('/api/v1/home');
    request.flush({ rows: [] });

    expect(request.request.method).toBe('GET');
    expect(response).toEqual({ rows: [] });
  });

  it('should ask for the next films of a category', () => {
    service.getFilms({ category: 'animacion', cursor: 'abc' }).subscribe();

    const request = http.expectOne(
      '/api/v1/films?category=animacion&cursor=abc',
    );
    expect(request.request.method).toBe('GET');
  });

  it('should ask for one film by its slug', () => {
    service.getFilm('canicas').subscribe();

    expect(http.expectOne('/api/v1/films/canicas').request.method).toBe('GET');
  });

  // The slug comes from the address bar: it must not change the path.
  it('should not let the slug escape its path segment', () => {
    service.getFilm('../me?x=1').subscribe();

    http.expectOne('/api/v1/films/..%2Fme%3Fx%3D1');
  });

  it('should ask for one director by their slug', () => {
    service.getDirector('ana-ruiz').subscribe();

    const request = http.expectOne('/api/v1/directors/ana-ruiz');
    expect(request.request.method).toBe('GET');
  });

  it('should not let the director slug escape its path segment', () => {
    service.getDirector('../me?x=1').subscribe();

    http.expectOne('/api/v1/directors/..%2Fme%3Fx%3D1');
  });

  it('should ask for the first films without any parameter', () => {
    service.getFilms({}).subscribe();

    http.expectOne('/api/v1/films');
  });

  it('should ask for the categories and the genres', () => {
    service.getCategories().subscribe();
    service.getGenres().subscribe();

    http.expectOne('/api/v1/categories');
    http.expectOne('/api/v1/genres');
  });
});
