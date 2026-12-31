import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { provideIonicAngular } from '@ionic/angular';
import type { FilmCardResponse, HomeRowResponse } from '@sala15/shared-types';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { VisibilityService } from '../../core/platform/visibility.service';
import { FakeVisibility } from '../../core/platform/visibility.testing';
import { HomePage } from './home.page';

const film = (slug: string): FilmCardResponse => ({
  id: slug,
  slug,
  title: slug,
  year: 2024,
  durationSeconds: 720,
  posterUrl: null,
  isFree: false,
});

const row = (
  type: HomeRowResponse['type'],
  extra: Partial<HomeRowResponse> = {},
): HomeRowResponse => ({
  type,
  items: [film('canicas')],
  nextCursor: null,
  ...extra,
});

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let http: HttpTestingController;
  let visibility: FakeVisibility;

  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent;
  const headings = () =>
    [...element().querySelectorAll('h2')].map((h2) => h2.textContent?.trim());
  const links = () =>
    [...element().querySelectorAll('a')].map((a) => a.getAttribute('href'));

  const answer = async (rows: HomeRowResponse[]) => {
    http.expectOne('/api/v1/home').flush({ rows });
    await fixture.whenStable();
  };

  const changeLanguage = async (language: string) => {
    const transloco = TestBed.inject(TranslocoService);
    await firstValueFrom(transloco.load(language));
    transloco.setActiveLang(language);
    await fixture.whenStable();
  };

  const reachEnd = async (index = 0) => {
    visibility.show(element().querySelectorAll('.end')[index]);
    await fixture.whenStable();
  };

  const nextFilms = (query: string) => http.expectOne(`/api/v1/films?${query}`);

  const answerNext = async (
    query: string,
    slug: string,
    nextCursor: string | null = null,
  ) => {
    nextFilms(query).flush({ items: [film(slug)], nextCursor });
    await fixture.whenStable();
  };

  beforeEach(async () => {
    visibility = new FakeVisibility();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideIonicAngular({}),
        provideI18n(),
        { provide: VisibilityService, useValue: visibility },
      ],
    });
    // The translation files are loaded on demand: wait for the default one.
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    fixture = TestBed.createComponent(HomePage);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('should say that the films are loading', () => {
    http.expectOne('/api/v1/home');

    expect(text()).toContain('Cargando...');
  });

  it('should show one row per row of the API, with its heading', async () => {
    await answer([
      row('featured'),
      row('newest'),
      row('category', { slug: 'animacion', name: 'Animación' }),
      row('genre', { slug: 'drama', name: 'Drama' }),
    ]);

    expect(headings()).toEqual([
      'Destacados',
      'Novedades',
      'Animación',
      'Drama',
    ]);
    expect(links()).toEqual(Array(4).fill('/es/film/canicas'));
    expect(text()).not.toContain('Cargando...');
  });

  it('should say that there are no films yet', async () => {
    await answer([]);

    expect(text()).toContain('Todavía no hay cortos.');
  });

  it('should say that the films could not be loaded', async () => {
    http
      .expectOne('/api/v1/home')
      .flush(null, { status: 502, statusText: 'Bad Gateway' });
    await fixture.whenStable();

    expect(text()).toContain('No se han podido cargar los cortos.');
    expect(text()).not.toContain('Cargando...');
  });

  it('should ask for the films again when the language changes', async () => {
    await answer([row('newest')]);

    await changeLanguage('eu');
    await answer([row('newest', { items: [film('marea')] })]);

    expect(links()).toEqual(['/eu/film/marea']);
  });

  it('should drop the answer of the previous language', async () => {
    const spanish = http.expectOne('/api/v1/home');

    await changeLanguage('eu');

    expect(spanish.cancelled).toBe(true);
    http.expectOne('/api/v1/home');
  });

  it('should add the next films when the end of a row is reached', async () => {
    await answer([
      row('newest'),
      row('category', {
        slug: 'animacion',
        name: 'Animación',
        nextCursor: 'abc',
      }),
    ]);

    await reachEnd(1);
    await answerNext('category=animacion&cursor=abc', 'marea');

    expect(links()).toEqual([
      '/es/film/canicas',
      '/es/film/canicas',
      '/es/film/marea',
    ]);
  });

  it('should filter the next films by the genre of the row', async () => {
    await answer([
      row('genre', { slug: 'drama', name: 'Drama', nextCursor: 'abc' }),
    ]);

    await reachEnd();

    nextFilms('genre=drama&cursor=abc');
  });

  it('should follow the cursor of each batch until the last one', async () => {
    await answer([row('newest', { nextCursor: 'abc' })]);

    await reachEnd();
    await answerNext('cursor=abc', 'marea', 'def');
    await reachEnd();
    await answerNext('cursor=def', 'duna');
    await reachEnd();

    expect(links()).toHaveLength(3);
  });

  it('should not ask twice while a batch is on its way', async () => {
    await answer([row('newest', { nextCursor: 'abc' })]);

    await reachEnd();
    await reachEnd();

    nextFilms('cursor=abc');
  });

  it('should keep the films and try again after a failure', async () => {
    await answer([row('newest', { nextCursor: 'abc' })]);

    await reachEnd();
    nextFilms('cursor=abc').flush(null, {
      status: 502,
      statusText: 'Bad Gateway',
    });
    await fixture.whenStable();

    expect(links()).toEqual(['/es/film/canicas']);
    await reachEnd();
    await answerNext('cursor=abc', 'marea');
    expect(links()).toHaveLength(2);
  });

  it('should drop a batch of the previous language', async () => {
    await answer([row('newest', { nextCursor: 'abc' })]);
    await reachEnd();
    const spanish = nextFilms('cursor=abc');

    await changeLanguage('eu');

    expect(spanish.cancelled).toBe(true);
    http.expectOne('/api/v1/home');
  });
});
