import { DOCUMENT, inject, InjectionToken } from '@angular/core';

/** The browser window, or null where there is none (server rendering). */
export const WINDOW = new InjectionToken<Window | null>('WINDOW', {
  providedIn: 'root',
  factory: () => inject(DOCUMENT).defaultView,
});
