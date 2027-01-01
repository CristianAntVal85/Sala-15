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
import { provideI18n } from '../../core/i18n/provide-i18n';
import { LoginPage } from './login.page';

@Component({ template: '' })
class BlankPage {}

const LOGIN = '/api/v1/auth/login';

describe('LoginPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const element = () => harness.routeNativeElement as HTMLElement;
  const input = (name: string) =>
    element().querySelector(`input[name=${name}]`) as HTMLInputElement;
  const alerts = () =>
    [...element().querySelectorAll('[role=alert]')].map((alert) =>
      alert.textContent?.trim(),
    );

  const type = (name: string, value: string) => {
    input(name).value = value;
    input(name).dispatchEvent(new Event('input'));
  };

  const submit = async (email = 'ana@example.com', password = 'secret') => {
    type('email', email);
    type('password', password);
    element().querySelector('form')?.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();
  };

  const fail = async (status: number) => {
    http.expectOne(LOGIN).flush(null, { status, statusText: 'Error' });
    await harness.fixture.whenStable();
  };

  const open = async (url = '/es/login') => {
    harness = await RouterTestingHarness.create(url);
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'es/login', component: LoginPage },
          { path: '**', component: BlankPage },
        ]),
        provideIonicAngular({}),
        provideI18n(),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it.each([
    ['', '/es/admin'],
    ['?returnUrl=%2Fes%2Fadmin%3Ftab%3D2', '/es/admin?tab=2'],
    // The language may have changed on the way.
    ['?returnUrl=%2Feu%2Fadmin', '/es/admin'],
    // Only admin pages: a link could carry any address.
    ['?returnUrl=%2Fes%2Flogin', '/es/admin'],
    ['?returnUrl=%2Fes%2Fadministrator', '/es/admin'],
    ['?returnUrl=%2Fes%2Fadmin&returnUrl=x', '/es/admin'],
    // The router cannot read a lone percent sign.
    ['?returnUrl=%2Fes%2Fadmin%3F%25', '/es/admin'],
    ['?returnUrl=https:%2F%2Fevil.example', '/es/admin'],
    ['?returnUrl=%2F%2Fevil.example', '/es/admin'],
    ['?returnUrl=%2F%5Cevil.example', '/es/admin'],
  ])('should log in and, with "%s", go to %s', async (query, target) => {
    await open(`/es/login${query}`);

    await submit();
    const login = http.expectOne(LOGIN);
    expect(login.request.body).toEqual({
      email: 'ana@example.com',
      password: 'secret',
    });
    login.flush({ accessToken: 'T1' });

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe(target));
  });

  it.each([
    [401, 'El email o la contraseña no son correctos.'],
    [429, 'Demasiados intentos. Espera un minuto y vuelve a probar.'],
    [503, 'No se ha podido iniciar sesión. Inténtalo de nuevo.'],
  ])('should explain a %i and let try again', async (status, message) => {
    await open();
    await submit();
    await fail(status);

    expect(alerts()).toEqual([message]);
    expect(TestBed.inject(Router).url).toBe('/es/login');
    await submit();
    expect(alerts()).toEqual([]);
    http.expectOne(LOGIN);
  });

  it.each([
    ['', '', 2],
    ['not-an-email', 'secret', 1],
    ['ana@example.com', '', 1],
  ])(
    'should not send "%s" and "%s", and mark %i fields',
    async (email, password, count) => {
      await open();
      expect(alerts()).toEqual([]);

      await submit(email, password);

      http.expectNone(LOGIN);
      expect(alerts()).toHaveLength(count);
      expect(element().querySelectorAll('[aria-invalid=true]')).toHaveLength(
        count,
      );
    },
  );

  it('should send a double submit once', async () => {
    await open();

    await submit();
    await submit();

    http.expectOne(LOGIN);
  });

  it('should forget what was typed when the visitor moves on', async () => {
    await open();
    await submit();
    await fail(503);

    // Ionic may keep this page alive, hidden behind the next one.
    await harness.navigateByUrl('/es/login?step=2');

    expect([input('email').value, input('password').value]).toEqual(['', '']);
    expect(alerts()).toEqual([]);
  });

  it('should not pull back a visitor who left while logging in', async () => {
    await open();
    await submit();
    const login = http.expectOne(LOGIN);

    await harness.navigateByUrl('/es/login?step=2');

    expect(login.cancelled).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/es/login?step=2');
  });

  it('should let the browser fill in the saved account', async () => {
    await open();

    expect(input('email').autocomplete).toBe('username');
    expect(input('password').autocomplete).toBe('current-password');
    expect(input('password').type).toBe('password');
  });
});
