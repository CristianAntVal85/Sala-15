import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideIonicAngular } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let http: HttpTestingController;

  const text = () => (fixture.nativeElement as HTMLElement).textContent;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIonicAngular({}),
        provideI18n(),
      ],
    });
    // The translation files are loaded on demand: wait for the default one.
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    fixture = TestBed.createComponent(HomePage);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('should show its texts in Spanish by default', () => {
    http.expectOne('/api/v1/health');

    expect(text()).toContain('Cortometrajes, muy pronto.');
  });

  it('should fall back to Spanish when the language has no translation', async () => {
    http.expectOne('/api/v1/health');
    const transloco = TestBed.inject(TranslocoService);

    await firstValueFrom(transloco.load('eu'));
    transloco.setActiveLang('eu');
    await fixture.whenStable();

    expect(text()).toContain('Cortometrajes, muy pronto.');
  });

  it('should show that the API is ok', async () => {
    http.expectOne('/api/v1/health').flush({ status: 'ok' });
    await fixture.whenStable();

    expect(text()).toContain('API: ok');
  });

  it('should show that the API is unavailable when the request fails', async () => {
    http
      .expectOne('/api/v1/health')
      .flush(null, { status: 502, statusText: 'Bad Gateway' });
    await fixture.whenStable();

    expect(text()).toContain('API: no disponible');
  });
});
