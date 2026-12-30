import { TestBed } from '@angular/core/testing';
import { BrowserLanguageService } from './browser-language.service';
import { WINDOW } from './window';

function serviceWith(window: unknown): BrowserLanguageService {
  TestBed.configureTestingModule({
    providers: [{ provide: WINDOW, useValue: window }],
  });
  return TestBed.inject(BrowserLanguageService);
}

describe('BrowserLanguageService', () => {
  it('should return the languages of the browser', () => {
    const service = serviceWith({ navigator: { languages: ['eu-ES', 'en'] } });

    expect(service.languages()).toEqual(['eu-ES', 'en']);
  });

  it('should return no languages without a window', () => {
    expect(serviceWith(null).languages()).toEqual([]);
  });
});
