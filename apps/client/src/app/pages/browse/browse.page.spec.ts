import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideIonicAngular } from '@ionic/angular';
import type { FilmCardResponse } from '@sala15/shared-types';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { BrowsePage } from './browse.page';

const film = (slug: string): FilmCardResponse => ({
  id: slug,
  slug,
  title: slug,
  year: 2024,
  durationSeconds: 720,
  posterUrl: null,
  isFree: false,
});

const CATEGORIES = [
  { slug: 'animacion', name: 'Animación', description: '' },
  { slug: 'documental', name: 'Documental', description: '' },
];
const GENRES = [{ slug: 'drama', name: 'Drama' }];

describe('BrowsePage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const element = () => harness.routeNativeElement as HTMLElement;
  const text = () => element().textContent;
  const links = () =>
    [...element().querySelectorAll('a')].map((a) => a.getAttribute('href'));
  const select = (name: string) =>
    element().querySelector<HTMLSelectElement>(`select[name="${name}"]`)!;
  const options = (name: string) =>
    [...select(name).options].map((option) => option.textContent?.trim());

  const visit = async (url = '/es/browse') => {
    harness = await RouterTestingHarness.create(url);
  };

  const answerOptions = async () => {
    http.expectOne('/api/v1/categories').flush(CATEGORIES);
    http.expectOne('/api/v1/genres').flush(GENRES);
    await harness.fixture.whenStable();
  };

  const filmsRequest = (query = '') =>
    http.expectOne(`/api/v1/films${query && `?${query}`}`);

  const answerFilms = async (slugs: string[], query = '') => {
    filmsRequest(query).flush({ items: slugs.map(film), nextCursor: null });
    await harness.fixture.whenStable();
  };

  const choose = async (name: string, value: string) => {
    select(name).value = value;
    select(name).dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
  };

  const changeLanguage = async (language: string) => {
    const transloco = TestBed.inject(TranslocoService);
    await firstValueFrom(transloco.load(language));
    transloco.setActiveLang(language);
    await harness.fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'es/browse', component: BrowsePage }]),
        provideIonicAngular({}),
        provideI18n(),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should show one card per film', async () => {
    await visit();
    await answerOptions();
    await answerFilms(['canicas', 'marea']);

    expect(element().querySelector('h1')?.textContent).toContain('Catálogo');
    expect(links()).toEqual(['/es/film/canicas', '/es/film/marea']);
  });

  it('should offer every category and genre, and also all of them', async () => {
    await visit();
    await answerOptions();
    await answerFilms([]);

    expect(options('category')).toEqual(['Todas', 'Animación', 'Documental']);
    expect(options('genre')).toEqual(['Todos', 'Drama']);
  });

  it('should apply the filters of the URL', async () => {
    await visit('/es/browse?category=documental&genre=drama');
    await answerOptions();
    await answerFilms(['marea'], 'category=documental&genre=drama');

    expect(select('category').value).toBe('documental');
    expect(select('genre').value).toBe('drama');
  });

  it('should write the chosen filter in the URL and ask again', async () => {
    await visit('/es/browse?genre=drama');
    await answerOptions();
    await answerFilms(['canicas'], 'genre=drama');

    await choose('category', 'animacion');

    expect(TestBed.inject(Router).url).toBe(
      '/es/browse?genre=drama&category=animacion',
    );
    await answerFilms(['marea'], 'category=animacion&genre=drama');
    expect(links()).toEqual(['/es/film/marea']);
  });

  it('should remove the filter from the URL when all is chosen', async () => {
    await visit('/es/browse?genre=drama');
    await answerOptions();
    await answerFilms([], 'genre=drama');

    await choose('genre', '');

    expect(TestBed.inject(Router).url).toBe('/es/browse');
    await answerFilms([]);
  });

  it('should drop the answer of the previous filter', async () => {
    await visit();
    await answerOptions();
    const unfiltered = filmsRequest();

    await choose('genre', 'drama');

    expect(unfiltered.cancelled).toBe(true);
    await answerFilms([], 'genre=drama');
  });

  it('should say that the films are loading', async () => {
    await visit();
    await answerOptions();
    filmsRequest();

    expect(text()).toContain('Cargando...');
  });

  it('should say that no film matches the filters', async () => {
    await visit();
    await answerOptions();
    await answerFilms([]);

    expect(text()).toContain('No hay cortos con estos filtros.');
  });

  it('should say that the films could not be loaded', async () => {
    await visit();
    await answerOptions();
    filmsRequest().flush(null, { status: 502, statusText: 'Bad Gateway' });
    await harness.fixture.whenStable();

    expect(text()).toContain('No se han podido cargar los cortos.');
  });

  it('should still show the films when the filters cannot be loaded', async () => {
    await visit();
    for (const url of ['/api/v1/categories', '/api/v1/genres']) {
      http.expectOne(url).flush(null, { status: 502, statusText: 'Error' });
    }
    await answerFilms(['canicas']);

    expect(links()).toEqual(['/es/film/canicas']);
    expect(options('category')).toEqual(['Todas']);
  });

  it('should ask for everything again when the language changes', async () => {
    await visit();
    await answerOptions();
    await answerFilms(['canicas']);

    await changeLanguage('eu');

    await answerOptions();
    await answerFilms(['marea']);
    expect(links()).toEqual(['/eu/film/marea']);
  });
});
