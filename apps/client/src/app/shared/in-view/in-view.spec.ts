import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VisibilityService } from '../../core/platform/visibility.service';
import { FakeVisibility } from '../../core/platform/visibility.testing';
import { InView } from './in-view';

@Component({
  imports: [InView],
  template: `
    @if (shown()) {
      <div (appInView)="times = times + 1" [appInViewKey]="key()"></div>
    }
  `,
})
class Host {
  readonly shown = signal(true);
  readonly key = signal(1);
  times = 0;
}

describe('InView', () => {
  let fixture: ComponentFixture<Host>;
  let visibility: FakeVisibility;

  const target = () =>
    (fixture.nativeElement as HTMLElement).querySelector('div');

  beforeEach(async () => {
    visibility = new FakeVisibility();
    TestBed.configureTestingModule({
      providers: [{ provide: VisibilityService, useValue: visibility }],
    });
    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
  });

  it('should report every time the element comes into view', () => {
    expect(fixture.componentInstance.times).toBe(0);

    visibility.show(target());
    visibility.show(target());

    expect(fixture.componentInstance.times).toBe(2);
  });

  it('should watch again when the key changes', async () => {
    const watch = vi.spyOn(visibility, 'visible');

    fixture.componentInstance.key.set(2);
    await fixture.whenStable();

    expect(watch).toHaveBeenCalledExactlyOnceWith(target());
  });

  it('should stop watching when the element is gone', async () => {
    const element = target();

    fixture.componentInstance.shown.set(false);
    await fixture.whenStable();
    visibility.show(element);

    expect(fixture.componentInstance.times).toBe(0);
  });
});
