import { Injectable } from '@angular/core';
import { EMPTY, Observable } from 'rxjs';

/** Wraps IntersectionObserver. */
@Injectable({ providedIn: 'root' })
export class VisibilityService {
  /**
   * Emits every time the element comes into view, including right away if it is
   * already there.
   */
  visible(element: Element): Observable<void> {
    if (typeof IntersectionObserver === 'undefined') {
      return EMPTY;
    }
    return new Observable((subscriber) => {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          subscriber.next();
        }
      });
      observer.observe(element);
      return () => observer.disconnect();
    });
  }
}
