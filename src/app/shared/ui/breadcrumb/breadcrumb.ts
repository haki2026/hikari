import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Crumb {
  label: string;
  /** Omit for the current page (last crumb). */
  link?: string;
  queryParams?: Record<string, string>;
}

@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      aria-label="Breadcrumb"
      class="flex flex-wrap items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant"
    >
      @for (crumb of items(); track $index; let last = $last) {
        @if (crumb.link && !last) {
          <a
            [routerLink]="crumb.link"
            [queryParams]="crumb.queryParams"
            class="transition-colors duration-state-change hover:text-light-primary"
            >{{ crumb.label }}</a
          >
          <span aria-hidden="true">/</span>
        } @else {
          <span class="text-light-on-surface" aria-current="page">{{ crumb.label }}</span>
        }
      }
    </nav>
  `,
})
export class Breadcrumb {
  readonly items = input.required<readonly Crumb[]>();
}
