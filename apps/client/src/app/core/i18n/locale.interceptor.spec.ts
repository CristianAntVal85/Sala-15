import { HttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { appConfig } from '../../app.config';

// Uses the app providers, so it also checks the interceptor is registered.
describe('localeInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let transloco: TranslocoService;

  const languageSentTo = (url: string) => {
    client.get(url).subscribe();
    return http.expectOne(url).request.headers.get('Accept-Language');
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    transloco = TestBed.inject(TranslocoService);
  });

  afterEach(() => http.verify());

  it('should send the active language to the API', () => {
    transloco.setActiveLang('eu');
    expect(languageSentTo('/api/v1/films')).toBe('eu');

    transloco.setActiveLang('en');
    expect(languageSentTo('/api/v1/films')).toBe('en');
  });

  it('should not touch requests to other servers', () => {
    transloco.setActiveLang('eu');

    expect(languageSentTo('https://example.com/api/v1/films')).toBeNull();
  });
});
