import { inject, Injectable } from '@angular/core';
import { WINDOW } from './window';

/** localStorage that never throws: private modes and settings can block it. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly window = inject(WINDOW);

  get(key: string): string | null {
    return this.attempt((storage) => storage.getItem(key)) ?? null;
  }

  set(key: string, value: string): void {
    this.attempt((storage) => storage.setItem(key, value));
  }

  remove(key: string): void {
    this.attempt((storage) => storage.removeItem(key));
  }

  private attempt<T>(action: (storage: Storage) => T): T | undefined {
    try {
      return this.window ? action(this.window.localStorage) : undefined;
    } catch {
      return undefined;
    }
  }
}
