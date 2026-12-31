import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import type { FilmCardResponse } from '@sala15/shared-types';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { FilmCard } from './film-card';

const FILM: FilmCardResponse = {
  id: '1',
  slug: 'canicas',
  title: 'Canicas',
  year: 2024,
  durationSeconds: 720,
  posterUrl: 'https://example.com/canicas.jpg',
  isFree: false,
};

describe('FilmCard', () => {
  let fixture: ComponentFixture<FilmCard>;

  const element = () => fixture.nativeElement as HTMLElement;

  const show = async (film: Partial<FilmCardResponse> = {}) => {
    fixture.componentRef.setInput('film', { ...FILM, ...film });
    fixture.componentRef.setInput('locale', 'es');
    await fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideI18n()],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    fixture = TestBed.createComponent(FilmCard);
  });

  it('should show the title, the year and the duration', async () => {
    await show();

    expect(element().textContent).toContain('Canicas');
    expect(element().textContent).toContain('2024');
    expect(element().textContent).toContain('12 min');
  });

  it('should round the duration to whole minutes', async () => {
    await show({ durationSeconds: 100 });

    expect(element().textContent).toContain('2 min');
  });

  it('should link to the film page in the current language', async () => {
    await show();

    expect(element().querySelector('a')?.getAttribute('href')).toBe(
      '/es/film/canicas',
    );
  });

  it('should show the poster as decoration, loaded on demand', async () => {
    await show();

    const poster = element().querySelector('img');
    expect(poster?.getAttribute('src')).toBe(FILM.posterUrl);
    // The title is already in the link: repeating it would be read twice.
    expect(poster?.getAttribute('alt')).toBe('');
    expect(poster?.getAttribute('loading')).toBe('lazy');
  });

  it('should show a box with the title when there is no poster', async () => {
    await show({ posterUrl: null });

    expect(element().querySelector('img')).toBeNull();
    const box = element().querySelector('.placeholder');
    expect(box?.textContent).toContain('Canicas');
    expect(box?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should show only the year when the duration is unknown', async () => {
    await show({ durationSeconds: null });

    expect(element().textContent).toContain('2024');
    expect(element().textContent).not.toContain('min');
  });
});
