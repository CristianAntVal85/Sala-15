import { inject, Injectable } from '@angular/core';
import { WINDOW } from './window';

@Injectable({ providedIn: 'root' })
export class BrowserLanguageService {
  private readonly window = inject(WINDOW);

  /** The user's preferred languages, most preferred first (e.g. 'eu-ES'). */
  languages(): readonly string[] {
    return this.window?.navigator.languages ?? [];
  }
}
