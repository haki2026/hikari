import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE } from '../../core/config/site.config';
import { OpenStatus } from '../../shared/ui/open-status/open-status';

@Component({
  selector: 'app-announcement-bar',
  imports: [OpenStatus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex flex-wrap items-center justify-center gap-x-gutter-md gap-y-0 border-b border-light-outline-variant bg-light-surface px-gutter-md py-gutter-xs font-body text-label-sm text-light-on-surface-variant"
    >
      <a [href]="site.hotlineHref" class="tabular-nums text-light-primary hover:underline"
        >Tư vấn: {{ site.hotline }}</a
      >
      <app-open-status />
    </div>
  `,
})
export class AnnouncementBar {
  protected readonly site = SITE;
}
