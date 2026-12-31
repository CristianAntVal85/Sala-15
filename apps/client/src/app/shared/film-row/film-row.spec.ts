import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import type { FilmCardResponse } from '@sala15/shared-types';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { FilmRow } from './film-row';

const film = (slug: string, title: string): FilmCardResponse => ({
  id: slug,
  slug,
  title,
  year: 2024,
  durationSeconds: 720,
  posterUrl: null,
  isFree: false,
});

describe('FilmRow', () => {
  let fixture: ComponentFixture<FilmRow>;

  const element = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideI18n()],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    fixture = TestBed.createComponent(FilmRow);
    fixture.componentRef.setInput('heading', 'Novedades');
    fixture.componentRef.setInput('films', [
      film('canicas', 'Canicas'),
      film('marea', 'Marea'),
    ]);
    fixture.componentRef.setInput('locale', 'es');
    await fixture.whenStable();
  });

  it('should show its heading', () => {
    expect(element().querySelector('h2')?.textContent).toContain('Novedades');
  });

  it('should show one card per film, in the given order', () => {
    const links = element().querySelectorAll('li app-film-card a');

    expect([...links].map((link) => link.getAttribute('href'))).toEqual([
      '/es/film/canicas',
      '/es/film/marea',
    ]);
  });
});
