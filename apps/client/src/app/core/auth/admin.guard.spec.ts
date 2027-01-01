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
import { provideI18n } from '../i18n/provide-i18n';
import { adminGuard } from './admin.guard';

@Component({ template: '' })
class BlankPage {}

describe('adminGuard', () => {
  /** Opens the panel while the API gives that answer about the account. */
  const visitAs = async (answer: { role: string } | { status: number }) => {
    const harness = await RouterTestingHarness.create();
    const visit = harness.navigateByUrl('/eu/admin?tab=2');
    await vi.waitFor(() => {
      const me = TestBed.inject(HttpTestingController).expectOne('/api/v1/me');
      if ('role' in answer) {
        me.flush(answer);
      } else {
        me.flush(null, { status: answer.status, statusText: 'Error' });
      }
    });
    await visit;
    return TestBed.inject(Router).url;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'eu', component: BlankPage },
          { path: 'eu/login', component: BlankPage },
          { path: 'eu/admin', component: BlankPage, canActivate: [adminGuard] },
        ]),
        provideI18n(),
      ],
    });
    TestBed.inject(TranslocoService).setActiveLang('eu');
  });

  it('should let an admin in', async () => {
    expect(await visitAs({ role: 'admin' })).toBe('/eu/admin?tab=2');
  });

  it.each(['user', 'creator'])(
    'should send a %s to the home page',
    async (role) => {
      expect(await visitAs({ role })).toBe('/eu');
    },
  );

  // 503: the login page can say that the API fails; a blank page cannot.
  it.each([401, 503])(
    'should ask to log in on a %i and remember the page',
    async (status) => {
      await visitAs({ status });

      const url = TestBed.inject(Router).parseUrl(TestBed.inject(Router).url);
      expect(TestBed.inject(Router).url).toMatch(/^\/eu\/login\?/);
      expect(url.queryParams).toEqual({ returnUrl: '/eu/admin?tab=2' });
    },
  );
});
