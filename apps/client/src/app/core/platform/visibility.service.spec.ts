import { TestBed } from '@angular/core/testing';
import { VisibilityService } from './visibility.service';

class FakeObserver {
  static last: FakeObserver;
  observed: Element[] = [];
  disconnected = false;

  constructor(
    private readonly callback: (entries: { isIntersecting: boolean }[]) => void,
  ) {
    FakeObserver.last = this;
  }

  observe(element: Element) {
    this.observed.push(element);
  }

  disconnect() {
    this.disconnected = true;
  }

  report(isIntersecting: boolean) {
    this.callback([{ isIntersecting }]);
  }
}

describe('VisibilityService', () => {
  let service: VisibilityService;
  const element = {} as Element;

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    service = TestBed.inject(VisibilityService);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should emit only when the element is in view', () => {
    let times = 0;

    service.visible(element).subscribe(() => times++);
    FakeObserver.last.report(false);
    FakeObserver.last.report(true);

    expect(FakeObserver.last.observed).toEqual([element]);
    expect(times).toBe(1);
  });

  it('should stop observing on unsubscribe', () => {
    service.visible(element).subscribe().unsubscribe();

    expect(FakeObserver.last.disconnected).toBe(true);
  });

  it('should never emit where the browser API does not exist', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    let completed = false;

    service.visible(element).subscribe({ complete: () => (completed = true) });

    expect(completed).toBe(true);
  });
});
