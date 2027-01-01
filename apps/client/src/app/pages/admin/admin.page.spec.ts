import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideIonicAngular } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { adminGuard } from '../../core/auth/admin.guard';
import { AuthService } from '../../core/auth/auth.service';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { AdminPage } from './admin.page';

@Component({ template: '' })
class BlankPage {}

const LOGOUT = '/api/v1/auth/logout';

describe('AdminPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const answerMe = (email: string) =>
    http.expectOne('/api/v1/me').flush({ email, role: 'admin' });
  const element = () => harness.routeNativeElement as HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          {
            path: 'es/admin',
            component: AdminPage,
            canActivate: [adminGuard],
          },
          { path: 'es/login', component: BlankPage },
        ]),
        provideIonicAngular({}),
        provideI18n(),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
    const visit = harness.navigateByUrl('/es/admin');
    await vi.waitFor(() => answerMe('ana@example.com'));
    await visit;
    await harness.fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('should say who is logged in', () => {
    expect(element().textContent).toContain('ana@example.com');
  });

  it('should follow the account when another one logs in', async () => {
    const auth = TestBed.inject(AuthService);

    // Ionic may keep this page alive meanwhile.
    auth.login({ email: 'bea@example.com', password: 'secret' }).subscribe();
    http.expectOne('/api/v1/auth/login').flush({ accessToken: 'T1' });
    await harness.fixture.whenStable();
    expect(element().textContent).not.toContain('ana@example.com');

    auth.getMe().subscribe();
    answerMe('bea@example.com');
    await harness.fixture.whenStable();
    expect(element().textContent).toContain('bea@example.com');
  });

  it('should log out and go to the login page', async () => {
    element().querySelector('button')?.click();
    http.expectOne(LOGOUT).flush(null);

    await vi.waitFor(() =>
      expect(TestBed.inject(Router).url).toBe('/es/login'),
    );
  });

  it('should stay and say that the logout failed', async () => {
    element().querySelector('button')?.click();
    http.expectOne(LOGOUT).flush(null, { status: 503, statusText: 'Error' });
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/es/admin');
    expect(element().querySelector('[role=alert]')?.textContent).toContain(
      'No se ha podido cerrar la sesión.',
    );
  });
});
