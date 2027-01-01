import type { CookieOptions, Request, Response } from 'express';
import { API_PREFIX } from '../app.setup.js';
import { REFRESH_TOKEN_LIFETIME_MS } from './refresh-tokens.service.js';

const NAME = 'refresh_token';

const OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  // Only login, refresh and logout get it.
  path: `/${API_PREFIX}/auth`,
};

export function setRefreshCookie(response: Response, token: string): void {
  response.cookie(NAME, token, {
    ...OPTIONS,
    maxAge: REFRESH_TOKEN_LIFETIME_MS,
  });
}

export function clearRefreshCookie(response: Response): void {
  response.clearCookie(NAME, OPTIONS);
}

// Our tokens have no character that needs decoding, so any other value simply
// matches no session.
export function readRefreshCookie(request: Request): string | undefined {
  return request.headers.cookie
    ?.split(';')
    .map((pair) => pair.trim())
    .find((pair) => pair.startsWith(`${NAME}=`))
    ?.slice(NAME.length + 1);
}
