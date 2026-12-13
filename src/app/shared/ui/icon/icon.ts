import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICONS, IconName } from './icons';

/**
 * Inline SVG icon. Sized with `1em`, so the usual Tailwind text-size classes set its size,
 * and coloured with `currentColor`.
 */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-block shrink-0 align-middle',
    style: 'width: 1em; height: 1em; line-height: 1;',
    'aria-hidden': 'true',
  },
  template: `<svg viewBox="0 -960 960 960" fill="currentColor" width="100%" height="100%" focusable="false">
    <path [attr.d]="path()" />
  </svg>`,
})
export class Icon {
  readonly name = input.required<IconName>();
  protected readonly path = computed(() => ICONS[this.name()]);
}
