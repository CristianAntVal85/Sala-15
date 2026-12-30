import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActiveLocalesService } from './active-locales.service';

describe('ActiveLocalesService', () => {
  let service: ActiveLocalesService;
  let http: HttpTestingController;
  let codes: string[] | undefined;

  const read = () => service.codes().subscribe((value) => (codes = value));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ActiveLocalesService);
    http = TestBed.inject(HttpTestingController);
    codes = undefined;
  });

  afterEach(() => http.verify());

  it('should return the codes of the active locales, asking only once', () => {
    read();
    http.expectOne('/api/v1/locales').flush([
      { code: 'es', name: 'Español' },
      { code: 'eu', name: 'Euskara' },
    ]);
    codes = undefined;
    read();

    expect(codes).toEqual(['es', 'eu']);
  });

  it('should return the active locales with their name', () => {
    let names: string[] = [];
    service
      .locales()
      .subscribe((locales) => (names = locales.map((locale) => locale.name)));
    http.expectOne('/api/v1/locales').flush([
      { code: 'es', name: 'Español' },
      { code: 'eu', name: 'Euskara' },
    ]);

    expect(names).toEqual(['Español', 'Euskara']);
  });

  it('should ignore an active locale without translation file', () => {
    read();
    http.expectOne('/api/v1/locales').flush([
      { code: 'es', name: 'Español' },
      { code: 'fr', name: 'Français' },
    ]);

    expect(codes).toEqual(['es']);
  });

  it('should assume only Spanish when the API fails, and ask again later', () => {
    read();
    http
      .expectOne('/api/v1/locales')
      .flush(null, { status: 502, statusText: 'Bad Gateway' });

    expect(codes).toEqual(['es']);

    read();
    http.expectOne('/api/v1/locales').flush([
      { code: 'es', name: 'Español' },
      { code: 'en', name: 'English' },
    ]);

    expect(codes).toEqual(['es', 'en']);
  });
});
