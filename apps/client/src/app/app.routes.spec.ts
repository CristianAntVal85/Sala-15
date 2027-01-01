import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIonicAngular } from '@ionic/angular';
import { of } from 'rxjs';
import { ActiveLocalesService } from './core/i18n/active-locales.service';
import { provideI18n } from './core/i18n/provide-i18n';
import { routes } from './app.routes';

describe('App routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIonicAngular({}),
        provideI18n(),
        {
          provide: ActiveLocalesService,
          useValue: {
            codes: () => of(['es']),
            locales: () => of([{ code: 'es', name: 'Español' }]),
          },
        },
      ],
    });
  });

  it('should show the film page of the slug in the URL', async () => {
    await RouterTestingHarness.create('/es/film/canicas');

    TestBed.inject(HttpTestingController).expectOne('/api/v1/films/canicas');
  });

  it('should show the director page of the slug in the URL', async () => {
    await RouterTestingHarness.create('/es/director/ana-ruiz');

    TestBed.inject(HttpTestingController).expectOne(
      '/api/v1/directors/ana-ruiz',
    );
  });

  it('should show the catalog', async () => {
    await RouterTestingHarness.create('/es/browse');

    TestBed.inject(HttpTestingController).expectOne('/api/v1/films');
  });

  it('should filter the catalog by the URL', async () => {
    await RouterTestingHarness.create('/es/browse?genre=drama');

    TestBed.inject(HttpTestingController).expectOne(
      '/api/v1/films?genre=drama',
    );
  });

  it('should ask who the visitor is before showing the admin panel', async () => {
    const harness = await RouterTestingHarness.create();
    const visit = harness.navigateByUrl('/es/admin');

    await vi.waitFor(() =>
      TestBed.inject(HttpTestingController)
        .expectOne('/api/v1/me')
        .flush(null, { status: 401, statusText: 'Unauthorized' }),
    );
    await visit;

    expect(TestBed.inject(Router).url).toBe(
      '/es/login?returnUrl=%2Fes%2Fadmin',
    );
  });

  it('should show the home page in the language of the root redirect', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(TestBed.inject(Router).url).toBe('/es');
    expect(
      harness.routeNativeElement?.querySelector('ion-title')?.textContent,
    ).toContain('Sala 15');
  });
});
