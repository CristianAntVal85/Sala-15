import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { BrowserLanguageService } from '../platform/browser-language.service';
import { ActiveLocalesService } from './active-locales.service';
import { localeGuard, redirectToPreferredLocale } from './locale-routing';
import { provideI18n } from './provide-i18n';

@Component({ template: '' })
class BlankPage {}

describe('Locale routing', () => {
  let browserLanguages: string[];

  const visit = async (url: string) => {
    await RouterTestingHarness.create(url);
    return TestBed.inject(Router).url;
  };

  beforeEach(() => {
    browserLanguages = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: '',
            pathMatch: 'full',
            redirectTo: redirectToPreferredLocale,
          },
          {
            path: ':locale',
            canActivate: [localeGuard],
            children: [
              { path: '', component: BlankPage },
              { path: 'film/:slug', component: BlankPage },
            ],
          },
        ]),
        provideI18n(),
        {
          provide: ActiveLocalesService,
          useValue: { codes: () => of(['es', 'en', 'eu']) },
        },
        {
          provide: BrowserLanguageService,
          useValue: { languages: () => browserLanguages },
        },
      ],
    });
  });

  it('should redirect the root to the first active browser language', async () => {
    browserLanguages = ['fr-FR', 'EU-es', 'en'];

    expect(await visit('/')).toBe('/eu');
  });

  it('should redirect the root to Spanish when no browser language is active', async () => {
    browserLanguages = ['fr'];

    expect(await visit('/')).toBe('/es');
  });

  it('should activate the language of the URL and set it on the document', async () => {
    expect(await visit('/eu')).toBe('/eu');
    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('eu');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('eu');
  });

  it('should show the same page in Spanish when the language is not active', async () => {
    expect(await visit('/gl/film/canicas?from=home#cast')).toBe(
      '/es/film/canicas?from=home#cast',
    );
    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('es');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('es');
  });
});
