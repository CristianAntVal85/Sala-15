import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideIonicAngular } from '@ionic/angular';
import type { FilmDetailResponse } from '@sala15/shared-types';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { FilmPage } from './film.page';

const FILM: FilmDetailResponse = {
  id: '1',
  slug: 'canicas',
  title: 'Canicas',
  synopsis: 'Dos hermanos y una bolsa de canicas.',
  year: 2024,
  durationSeconds: 720,
  country: 'ES',
  originalLanguage: 'es',
  hasDialogue: true,
  ageRating: '+12',
  posterUrl: 'https://example.com/poster.jpg',
  backdropUrl: 'https://example.com/backdrop.jpg',
  isFree: false,
  category: { slug: 'animacion', name: 'Animación' },
  genres: [
    { slug: 'drama', name: 'Drama' },
    { slug: 'familiar', name: 'Familiar' },
  ],
  directors: [
    { slug: 'ana-ruiz', name: 'Ana Ruiz', role: 'director' },
    { slug: 'luis-vega', name: 'Luis Vega', role: 'codirector' },
  ],
  subtitles: [{ locale: 'en', name: 'English' }],
};

describe('FilmPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const element = () => harness.routeNativeElement as HTMLElement;
  const text = () => element().textContent;
  const image = (name: string) =>
    element().querySelector(`img.${name}`)?.getAttribute('src');

  const request = (slug = 'canicas') => http.expectOne(`/api/v1/films/${slug}`);

  const answer = async (film: Partial<FilmDetailResponse> = {}) => {
    request().flush({ ...FILM, ...film });
    await harness.fixture.whenStable();
  };

  const fail = async (status: number) => {
    request().flush(null, { status, statusText: 'Error' });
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
        provideRouter([{ path: 'es/film/:slug', component: FilmPage }]),
        provideIonicAngular({}),
        provideI18n(),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/es/film/canicas');
  });

  afterEach(() => http.verify());

  it('should say that the film is loading', () => {
    request();

    expect(text()).toContain('Cargando...');
  });

  it('should show the data of the film', async () => {
    await answer();

    expect(element().querySelector('h1')?.textContent).toContain('Canicas');
    for (const expected of [
      '2024',
      '12 min',
      'Dos hermanos y una bolsa de canicas.',
      'Animación',
      'Drama',
      'Familiar',
      '+12',
      'English',
    ]) {
      expect(text()).toContain(expected);
    }
    expect(text()).not.toContain('Sin diálogos');
    expect(text()).not.toContain('Cargando...');
  });

  it('should name the country and the language instead of their codes', async () => {
    await answer();

    expect(text()).toContain('España');
    expect(text()).toContain('español');
  });

  it('should link to each director and mark the codirector', async () => {
    await answer();

    const links = [...element().querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/es/director/ana-ruiz',
      '/es/director/luis-vega',
    ]);
    expect(text()).toContain('(codirección)');
  });

  it('should show the poster and the backdrop', async () => {
    await answer();

    expect(image('poster')).toBe(FILM.posterUrl);
    expect(image('backdrop')).toBe(FILM.backdropUrl);
  });

  it('should leave out what the film does not have', async () => {
    await answer({
      durationSeconds: null,
      country: null,
      originalLanguage: null,
      ageRating: null,
      posterUrl: null,
      backdropUrl: null,
      subtitles: [],
    });

    expect(element().querySelector('img')).toBeNull();
    for (const absent of [
      'min',
      'País',
      'Idioma original',
      'Edad',
      'Subtítulos',
    ]) {
      expect(text()).not.toContain(absent);
    }
  });

  it('should say that the film has no dialogue', async () => {
    await answer({ hasDialogue: false });

    expect(text()).toContain('Sin diálogos');
  });

  it('should offer a watch button that does not work yet', async () => {
    await answer();

    const button = element().querySelector('ion-button')!;
    expect(button.textContent).toContain('Ver');
    expect(button.disabled).toBe(true);
  });

  it('should say that the film does not exist', async () => {
    await fail(404);

    expect(text()).toContain('Este corto no existe.');
  });

  it('should say that the film could not be loaded', async () => {
    await fail(502);

    expect(text()).toContain('No se ha podido cargar el corto.');
  });

  it('should show another film when the slug changes', async () => {
    await answer();

    await harness.navigateByUrl('/es/film/marea');
    request('marea').flush({ ...FILM, slug: 'marea', title: 'Marea' });
    await harness.fixture.whenStable();

    expect(element().querySelector('h1')?.textContent).toContain('Marea');
  });

  it('should ask again in the new language and drop the old answer', async () => {
    const spanish = request();

    await changeLanguage('eu');

    expect(spanish.cancelled).toBe(true);
    await answer();
    expect(element().querySelector('a')?.getAttribute('href')).toBe(
      '/eu/director/ana-ruiz',
    );
  });
});
