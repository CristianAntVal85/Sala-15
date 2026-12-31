import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideIonicAngular } from '@ionic/angular';
import { firstValueFrom, of } from 'rxjs';
import { ActiveLocalesService } from '../i18n/active-locales.service';
import { localeGuard } from '../i18n/locale-routing';
import { provideI18n } from '../i18n/provide-i18n';
import { Shell } from './shell';

@Component({ template: '' })
class BlankPage {}

const SPANISH = { code: 'es', name: 'Español' };
const BASQUE = { code: 'eu', name: 'Euskara' };

describe('Shell', () => {
  let active: { code: string; name: string }[];
  let harness: RouterTestingHarness;

  const element = () => harness.routeNativeElement as HTMLElement;
  const selector = () => element().querySelector('select');

  const visit = async (url: string) => {
    harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
  };

  beforeEach(async () => {
    active = [SPANISH, BASQUE];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: ':locale',
            component: Shell,
            canActivate: [localeGuard],
            children: [{ path: 'film/:slug', component: BlankPage }],
          },
        ]),
        provideIonicAngular({}),
        provideI18n(),
        {
          provide: ActiveLocalesService,
          useValue: {
            locales: () => of(active),
            codes: () => of(active.map((locale) => locale.code)),
          },
        },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
  });

  it('should show the name, the home link and the footer', async () => {
    await visit('/es/film/canicas');

    expect(element().querySelector('ion-title')?.textContent).toContain(
      'Sala 15',
    );
    expect(element().querySelector('nav a')?.textContent).toContain('Inicio');
    expect(element().querySelector('nav a')?.getAttribute('href')).toBe('/es');
    expect(element().querySelector('ion-footer')?.textContent).toContain(
      `© ${new Date().getFullYear()} Sala 15`,
    );
  });

  it('should link to the catalog', async () => {
    await visit('/es/film/canicas');

    const link = element().querySelectorAll('nav a')[1];
    expect(link?.textContent).toContain('Catálogo');
    expect(link?.getAttribute('href')).toBe('/es/browse');
  });

  it('should offer the active languages by their name', async () => {
    await visit('/es/film/canicas');

    const options = element().querySelectorAll('option');
    expect([...options].map((option) => option.textContent?.trim())).toEqual([
      'Español',
      'Euskara',
    ]);
  });

  it('should show the same page in the chosen language', async () => {
    await visit('/es/film/canicas?from=home');

    const select = selector() as HTMLSelectElement;
    expect(select.value).toBe('es');
    select.value = 'eu';
    select.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/eu/film/canicas?from=home');
    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('eu');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('eu');
  });

  it('should hide the selector when there is only one language', async () => {
    active = [SPANISH];

    await visit('/es/film/canicas');

    expect(selector()).toBeNull();
  });
});
