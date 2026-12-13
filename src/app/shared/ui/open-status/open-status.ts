import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { OpenStatusService } from '../../../core/services/open-status.service';

/** A small dot + sentence telling whether the hotline is staffed right now. Inherits text colour. */
@Component({
  selector: 'app-open-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-gutter-xs', role: 'status' },
  template: `
    <span
      aria-hidden="true"
      class="h-2 w-2 shrink-0 rounded-full"
      [class.bg-emerald-600]="status().open"
      [class.bg-light-outline]="!status().open"
    ></span>
    <span>{{ status().label }}</span>
  `,
})
export class OpenStatus {
  protected readonly status = inject(OpenStatusService).status;
}
