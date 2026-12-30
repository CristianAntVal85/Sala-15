import { DOCUMENT, inject, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BrowserLanguageService {
  private readonly document = inject(DOCUMENT);

  /** The user's preferred languages, most preferred first (e.g. 'eu-ES'). */
  languages(): readonly string[] {
    return this.document.defaultView?.navigator.languages ?? [];
  }
}
