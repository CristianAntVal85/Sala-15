import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';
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
      ],
    });
    fixture = TestBed.createComponent(HomePage);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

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

    expect(text()).toContain('API: unavailable');
  });
});
