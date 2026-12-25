import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIonicAngular } from '@ionic/angular';
import { routes } from './app.routes';

describe('App routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIonicAngular({}),
      ],
    });
  });

  it('should show the home page at the root URL', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(
      harness.routeNativeElement?.querySelector('ion-title')?.textContent,
    ).toContain('Sala 15');
  });
});
