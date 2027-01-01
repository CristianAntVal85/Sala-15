import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { appConfig } from '../../app.config';
import { AuthService, REFRESH_RETRY_DELAY_MS } from './auth.service';

const LOGIN = '/api/v1/auth/login';
const REFRESH = '/api/v1/auth/refresh';
const LOGOUT = '/api/v1/auth/logout';
const ME = '/api/v1/me';
const unauthorized = { status: 401, statusText: 'Unauthorized' };

// Uses the app providers, so it also checks the interceptor is registered.
describe('Session of the client', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  const logIn = (accessToken: string) => {
    auth.login({ email: 'ana@example.com', password: 'secret' }).subscribe();
    http.expectOne(LOGIN).flush({ accessToken });
  };

  /** Starts a request and records how it ends. */
  const get = (url: string) => {
    const result: { body?: unknown; error?: HttpErrorResponse } = {};
    const subscription = client.get(url).subscribe({
      next: (body) => (result.body = body),
      error: (error) => (result.error = error),
    });
    return { result, subscription };
  };

  const tokenOf = ({ request }: TestRequest) =>
    request.headers.get('Authorization');

  const reject = (request: TestRequest) => request.flush(null, unauthorized);

  describe('access token', () => {
    it('should send the credentials and then the token to the API', () => {
      auth.login({ email: 'ana@example.com', password: 'secret' }).subscribe();
      const login = http.expectOne({ method: 'POST', url: LOGIN });
      expect(login.request.body).toEqual({
        email: 'ana@example.com',
        password: 'secret',
      });
      login.flush({ accessToken: 'T1' });

      get(ME);

      expect(tokenOf(http.expectOne(ME))).toBe('Bearer T1');
    });

    it('should send no header without a session', () => {
      get('/api/v1/films');

      expect(tokenOf(http.expectOne('/api/v1/films'))).toBeNull();
    });

    it('should never send the token to other servers', () => {
      logIn('T1');

      get('https://example.com/api/v1/me');

      expect(
        tokenOf(http.expectOne('https://example.com/api/v1/me')),
      ).toBeNull();
    });

    it('should not write the token in the browser storage', () => {
      logIn('T1');

      expect(JSON.stringify({ ...localStorage })).not.toContain('T1');
      expect(JSON.stringify({ ...sessionStorage })).not.toContain('T1');
    });
  });

  describe('on a 401', () => {
    it('should renew the token and repeat the request', () => {
      logIn('T1');
      const { result } = get(ME);
      reject(http.expectOne(ME));

      http.expectOne({ method: 'POST', url: REFRESH }).flush({
        accessToken: 'T2',
      });

      const repeated = http.expectOne(ME);
      expect(tokenOf(repeated)).toBe('Bearer T2');
      repeated.flush({ name: 'Ana' });
      expect(result).toEqual({ body: { name: 'Ana' } });
    });

    it('should recover the session after a page reload', () => {
      const { result } = get(ME);
      reject(http.expectOne(ME));
      http.expectOne(REFRESH).flush({ accessToken: 'T1' });

      const repeated = http.expectOne(ME);
      expect(tokenOf(repeated)).toBe('Bearer T1');
      repeated.flush({ name: 'Ana' });
      expect(result.body).toEqual({ name: 'Ana' });
    });

    it('should renew once for several requests', () => {
      logIn('T1');
      const pages = [get('/api/v1/a'), get('/api/v1/b')];
      reject(http.expectOne('/api/v1/a'));
      reject(http.expectOne('/api/v1/b'));

      http.expectOne(REFRESH).flush({ accessToken: 'T2' });

      http.expectOne('/api/v1/a').flush('a');
      http.expectOne('/api/v1/b').flush('b');
      expect(pages.map(({ result }) => result.body)).toEqual(['a', 'b']);
    });

    it('should not renew again for a 401 that arrives late', () => {
      logIn('T1');
      get('/api/v1/a');
      get('/api/v1/b');
      const late = http.expectOne('/api/v1/b');
      reject(http.expectOne('/api/v1/a'));
      http.expectOne(REFRESH).flush({ accessToken: 'T2' });
      http.expectOne('/api/v1/a').flush('a');

      reject(late);

      expect(tokenOf(http.expectOne('/api/v1/b'))).toBe('Bearer T2');
    });

    it('should repeat the request only once', () => {
      logIn('T1');
      const { result } = get(ME);
      reject(http.expectOne(ME));
      http.expectOne(REFRESH).flush({ accessToken: 'T2' });

      reject(http.expectOne(ME));

      expect(result.error?.status).toBe(401);
    });

    it('should not renew on a wrong password', () => {
      let status = 0;
      auth
        .login({ email: 'ana@example.com', password: 'wrong' })
        .subscribe({ error: (error) => (status = error.status) });

      reject(http.expectOne(LOGIN));

      expect(status).toBe(401);
    });

    it('should not renew on other errors', () => {
      logIn('T1');
      const { result } = get(ME);

      http.expectOne(ME).flush(null, { status: 403, statusText: 'Forbidden' });

      expect(result.error?.status).toBe(403);
    });
  });

  describe('when renewing fails', () => {
    it('should try once more: another tab may have just renewed', () => {
      logIn('T1');
      const { result } = get(ME);
      reject(http.expectOne(ME));
      reject(http.expectOne(REFRESH));
      http.expectNone(REFRESH);

      vi.advanceTimersByTime(REFRESH_RETRY_DELAY_MS);

      http.expectOne(REFRESH).flush({ accessToken: 'T2' });
      http.expectOne(ME).flush({ name: 'Ana' });
      expect(result.body).toEqual({ name: 'Ana' });
    });

    it('should forget the token when the session is over', () => {
      logIn('T1');
      const { result } = get(ME);
      reject(http.expectOne(ME));
      reject(http.expectOne(REFRESH));
      vi.advanceTimersByTime(REFRESH_RETRY_DELAY_MS);
      reject(http.expectOne(REFRESH));

      expect(result.error?.status).toBe(401);
      get('/api/v1/films');
      expect(tokenOf(http.expectOne('/api/v1/films'))).toBeNull();
    });

    it('should report a server failure as such, and renew next time', () => {
      logIn('T1');
      const { result } = get(ME);
      reject(http.expectOne(ME));

      http
        .expectOne(REFRESH)
        .flush(null, { status: 503, statusText: 'Service Unavailable' });

      // Not a 401: the session may still be good.
      expect(result.error?.status).toBe(503);
      vi.advanceTimersByTime(REFRESH_RETRY_DELAY_MS);
      get(ME);
      reject(http.expectOne(ME));
      http.expectOne(REFRESH);
    });

    it('should finish renewing although the page is gone', () => {
      logIn('T1');
      const { subscription } = get(ME);
      reject(http.expectOne(ME));
      const refresh = http.expectOne(REFRESH);

      subscription.unsubscribe();

      // Cutting it could lose the new cookie and keep a spent one.
      expect(refresh.cancelled).toBe(false);
      // The browser also finishes it when the tab is reloaded or closed.
      expect(refresh.request.keepalive).toBe(true);
      refresh.flush({ accessToken: 'T2' });
      get(ME);
      expect(tokenOf(http.expectOne(ME))).toBe('Bearer T2');
    });
  });

  describe('logout', () => {
    it('should close the session and forget the token', () => {
      logIn('T1');

      auth.logout().subscribe();
      http.expectOne({ method: 'POST', url: LOGOUT }).flush(null);

      get('/api/v1/films');
      expect(tokenOf(http.expectOne('/api/v1/films'))).toBeNull();
    });

    it('should not get the token back from a renewal in progress', () => {
      logIn('T1');
      const { result } = get(ME);
      reject(http.expectOne(ME));
      const refresh = http.expectOne(REFRESH);
      auth.logout().subscribe();
      http.expectOne(LOGOUT).flush(null);

      refresh.flush({ accessToken: 'T2' });

      http.expectNone(ME);
      expect(result.error?.status).toBe(401);
      get('/api/v1/films');
      expect(tokenOf(http.expectOne('/api/v1/films'))).toBeNull();
    });
  });

  describe('when another account logs in', () => {
    it('should not repeat the requests of the previous one', () => {
      logIn('ANA');
      const { result } = get(ME);
      const late = http.expectOne(ME);
      logIn('BETO');

      reject(late);

      http.expectNone(ME);
      http.expectNone(REFRESH);
      expect(result.error?.status).toBe(401);
    });

    it('should not take the late answer about the previous one', () => {
      logIn('ANA');
      auth.getMe().subscribe();
      const late = http.expectOne(ME);
      logIn('BETO');

      late.flush({ email: 'ana@example.com' });

      expect(auth.account()).toBeNull();
    });

    it('should not repeat those that were waiting for a renewal', () => {
      logIn('ANA');
      const { result } = get(ME);
      reject(http.expectOne(ME));
      const refresh = http.expectOne(REFRESH);
      logIn('BETO');

      refresh.flush({ accessToken: 'ANA2' });

      http.expectNone(ME);
      expect(result.error?.status).toBe(401);
      get(ME);
      expect(tokenOf(http.expectOne(ME))).toBe('Bearer BETO');
    });
  });
});
