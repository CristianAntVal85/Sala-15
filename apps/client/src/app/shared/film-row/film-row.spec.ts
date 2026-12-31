import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import type { FilmCardResponse } from '@sala15/shared-types';
import { firstValueFrom } from 'rxjs';
import { provideI18n } from '../../core/i18n/provide-i18n';
import { VisibilityService } from '../../core/platform/visibility.service';
import { FakeVisibility } from '../../core/platform/visibility.testing';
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

  let visibility: FakeVisibility;
  let ends: number;

  const element = () => fixture.nativeElement as HTMLElement;
  const reachEnd = () => visibility.show(element().querySelector('.end'));

  beforeEach(async () => {
    visibility = new FakeVisibility();
    ends = 0;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideI18n(),
        { provide: VisibilityService, useValue: visibility },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslocoService).load('es'));
    fixture = TestBed.createComponent(FilmRow);
    fixture.componentInstance.endReached.subscribe(() => ends++);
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

  it('should report that its end came into view', () => {
    expect(ends).toBe(0);

    reachEnd();

    expect(ends).toBe(1);
  });

  // On a very wide screen the end can stay in view after a batch arrives, and
  // the browser only reports changes: observing again asks for the current state.
  it('should watch its end again when the films change', async () => {
    const watch = vi.spyOn(visibility, 'visible');

    fixture.componentRef.setInput('films', [film('duna', 'Duna')]);
    await fixture.whenStable();

    expect(watch).toHaveBeenCalledOnce();
  });
});
