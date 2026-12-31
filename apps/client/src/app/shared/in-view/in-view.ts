import {
  afterRenderEffect,
  Directive,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { VisibilityService } from '../../core/platform/visibility.service';

/** Reports that the element came into view. */
@Directive({
  selector: '[appInView]',
})
export class InView {
  /**
   * Watching starts over when this changes, which reports again an element that
   * never left the view. Pass what was added above it.
   */
  readonly appInViewKey = input<unknown>();
  readonly appInView = output<void>();

  constructor() {
    const visibility = inject(VisibilityService);
    const element = inject<ElementRef<Element>>(ElementRef).nativeElement;

    afterRenderEffect((onCleanup) => {
      this.appInViewKey();
      const watch = visibility
        .visible(element)
        .subscribe(() => this.appInView.emit());
      onCleanup(() => watch.unsubscribe());
    });
  }
}
