import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE } from '../../core/config/site.config';

@Component({
  selector: 'app-announcement-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="border-b border-light-outline-variant bg-light-surface px-gutter-md py-gutter-xs lg:px-page-margin"
    >
      <div class="mx-auto hidden max-w-7xl items-center justify-between lg:flex">
        <span class="font-body text-label-sm text-light-on-surface-variant"
          >Trang giới thiệu sản phẩm chính hãng {{ site.brand }}</span
        >
        <span class="font-body text-body-sm text-light-on-surface">{{ site.tagline }}</span>
        <a
          [href]="site.hotlineHref"
          class="font-body text-label-sm text-light-primary hover:underline"
          >Hotline: {{ site.hotline }}</a
        >
      </div>
      <p class="text-center font-body text-label-sm text-light-on-surface lg:hidden">
        Catalogue sản phẩm {{ site.brand }} • Chuẩn Nhật
      </p>
    </div>
  `,
})
export class AnnouncementBar {
  protected readonly site = SITE;
}
