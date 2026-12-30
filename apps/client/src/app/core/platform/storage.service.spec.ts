import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';
import { WINDOW } from './window';

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

function serviceWith(window: unknown): StorageService {
  TestBed.configureTestingModule({
    providers: [{ provide: WINDOW, useValue: window }],
  });
  return TestBed.inject(StorageService);
}

describe('StorageService', () => {
  it('should store, read and remove a value', () => {
    const storage = serviceWith({ localStorage: memoryStorage() });

    storage.set('language', 'eu');
    expect(storage.get('language')).toBe('eu');

    storage.remove('language');
    expect(storage.get('language')).toBeNull();
  });

  it('should behave as empty when the browser blocks the storage', () => {
    const storage = serviceWith({
      get localStorage(): Storage {
        throw new Error('SecurityError');
      },
    });

    expect(() => storage.set('language', 'eu')).not.toThrow();
    expect(() => storage.remove('language')).not.toThrow();
    expect(storage.get('language')).toBeNull();
  });

  it('should behave as empty without a window', () => {
    const storage = serviceWith(null);

    storage.set('language', 'eu');

    expect(storage.get('language')).toBeNull();
  });
});
