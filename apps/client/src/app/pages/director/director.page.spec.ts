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
import type {
  DirectorDetailResponse,
  FilmCardResponse,
} from '@sala15/shared-types';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { DirectorPage } from './director.page';

const card = (slug: string): FilmCardResponse => ({
  id: slug,
  slug,
  title: slug,
  year: 2024,
  durationSeconds: 720,
  posterUrl: null,
  isFree: false,
});

const DIRECTOR: DirectorDetailResponse = {
  slug: 'ana-ruiz',
  name: 'Ana Ruiz',
  bio: 'Rueda en Valencia desde 2015.',
  photoUrl: 'https://example.com/photo.jpg',
  country: 'ES',
  website: 'https://example.com/ana',
  films: [card('marea'), card('canicas')],
};

describe('DirectorPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const element = () => harness.routeNativeElement as HTMLElement;
  const text = () => element().textContent;
  const links = () =>
    [...element().querySelectorAll('a')].map((link) =>
      link.getAttribute('href'),
    );

  const request = (slug = 'ana-ruiz') =>
    http.expectOne(`/api/v1/directors/${slug}`);

  const answer = async (director: Partial<DirectorDetailResponse> = {}) => {
    request().flush({ ...DIRECTOR, ...director });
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
        provideRouter([{ path: 'es/director/:slug', component: DirectorPage }]),
        provideIonicAngular({}),
        provideI18n(),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/es/director/ana-ruiz');
  });

  afterEach(() => http.verify());

  it('should say that the director is loading', () => {
    request();

    expect(text()).toContain('Cargando...');
  });

  it('should show who the director is', async () => {
    await answer();

    expect(element().querySelector('h1')?.textContent).toContain('Ana Ruiz');
    expect(text()).toContain('Rueda en Valencia desde 2015.');
    expect(text()).toContain('España');
    expect(element().querySelector('img.photo')?.getAttribute('src')).toBe(
      DIRECTOR.photoUrl,
    );
    expect(links()).toContain(DIRECTOR.website);
    expect(text()).not.toContain('Cargando...');
  });

  it('should show one card per film', async () => {
    await answer();

    expect(links().filter((href) => href?.startsWith('/es/film/'))).toEqual([
      '/es/film/marea',
      '/es/film/canicas',
    ]);
  });

  it('should leave out what the director does not have', async () => {
    await answer({
      bio: '',
      photoUrl: null,
      country: null,
      website: null,
    });

    expect(element().querySelector('img.photo')).toBeNull();
    expect(text()).not.toContain('País');
    expect(text()).not.toContain('Web');
  });

  it('should say that the director does not exist', async () => {
    await fail(404);

    expect(text()).toContain('Este director no existe.');
  });

  it('should say that the director could not be loaded', async () => {
    await fail(502);

    expect(text()).toContain('No se ha podido cargar la ficha.');
  });

  it('should show another director when the slug changes', async () => {
    await answer();

    await harness.navigateByUrl('/es/director/luis-vega');
    request('luis-vega').flush({ ...DIRECTOR, name: 'Luis Vega' });
    await harness.fixture.whenStable();

    expect(element().querySelector('h1')?.textContent).toContain('Luis Vega');
  });

  it('should ask again in the new language and drop the old answer', async () => {
    const spanish = request();

    await changeLanguage('eu');

    expect(spanish.cancelled).toBe(true);
    await answer();
    expect(links()).toContain('/eu/film/marea');
  });
});
