import { Observable, Subscriber } from 'rxjs';

/** For specs: decides when an element comes into view. */
export class FakeVisibility {
  private readonly observers = new Map<Element, Subscriber<void>>();

  visible(element: Element): Observable<void> {
    return new Observable((subscriber) => {
      this.observers.set(element, subscriber);
      return () => this.observers.delete(element);
    });
  }

  show(element: Element | null): void {
    if (element) {
      this.observers.get(element)?.next();
    }
  }
}
