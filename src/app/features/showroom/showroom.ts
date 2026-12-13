import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { SHOWROOMS } from '../../core/data/showrooms.data';
import { Breadcrumb, Crumb } from '../../shared/ui/breadcrumb/breadcrumb';
import { Icon } from '../../shared/ui/icon/icon';

@Component({
  selector: 'app-showroom',
  imports: [Breadcrumb, Icon, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-gutter-md py-gutter-md lg:px-page-margin">
      <app-breadcrumb [items]="crumbs" />
    </div>

    <section class="mx-auto max-w-7xl px-gutter-md pb-section lg:px-page-margin">
      <div class="flex max-w-3xl flex-col gap-gutter-md">
        <span
          class="inline-flex items-center gap-gutter-xs self-start rounded-full bg-light-secondary-container px-gutter-md py-gutter-xs font-body text-label-sm text-light-on-secondary-container"
        >
          <app-icon name="storefront" class="text-body-md" />
          Hệ thống Showroom
        </span>
        <h1 class="text-balance font-headline text-display-lg-mobile text-light-primary lg:text-display-lg">
          Trải nghiệm trực tiếp tại Showroom {{ site.brand }}
        </h1>
        <p class="text-pretty font-body text-body-md text-light-on-surface-variant">
          Trang web cung cấp thông tin và thông số sản phẩm chính hãng, không phát sinh giao dịch trực
          tuyến. Quý khách có thể đến Showroom tại Hà Nội và TP. Hồ Chí Minh để cầm nắm sản phẩm, được
          tư vấn trực tiếp hoặc gọi tổng đài để được hỗ trợ.
        </p>
      </div>

      <div class="mt-gutter-xl grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
        @for (showroom of showrooms; track showroom.id) {
          <article
            class="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface p-gutter-lg"
          >
            <div class="flex flex-col gap-gutter-xs">
              <span class="font-body text-label-sm uppercase tracking-wide text-light-secondary">{{
                showroom.city
              }}</span>
              <h2 class="font-headline text-headline-md text-light-primary">{{ showroom.name }}</h2>
            </div>
            <ul class="flex flex-col gap-gutter-sm text-light-on-surface">
              <li class="flex items-start gap-gutter-sm">
                <app-icon name="location-on" class="mt-0.5 text-title-md text-light-primary" />
                <span class="font-body text-body-md">{{ showroom.address }}</span>
              </li>
              <li class="flex items-start gap-gutter-sm">
                <app-icon name="schedule" class="mt-0.5 text-title-md text-light-primary" />
                <span class="font-body text-body-md">Mở cửa: {{ showroom.hours }}</span>
              </li>
              <li class="flex items-start gap-gutter-sm">
                <app-icon name="call" class="mt-0.5 text-title-md text-light-primary" />
                <span class="font-body text-body-md tabular-nums"
                  >Hotline: {{ showroom.phone }} (Miễn phí)</span
                >
              </li>
            </ul>
            <a
              [href]="showroom.phoneHref"
              class="inline-flex items-center justify-center gap-gutter-xs self-start rounded-base bg-light-primary px-gutter-lg py-gutter-sm font-body text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container"
            >
              <app-icon name="call" class="text-title-md" />
              <span>Gọi tổng đài</span>
            </a>
          </article>
        }
      </div>

      <div
        class="mt-gutter-xl flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-lg lg:flex-row lg:items-center lg:justify-between"
      >
        <div class="flex max-w-prose flex-col gap-gutter-xs">
          <h2 class="font-headline text-headline-md text-light-primary">Muốn xem sản phẩm trước khi đến?</h2>
          <p class="text-pretty font-body text-body-md text-light-on-surface-variant">
            Xem thông số chi tiết của từng sản phẩm, sau đó ghé Showroom để được tư vấn và trải nghiệm
            thực tế.
          </p>
        </div>
        <a
          routerLink="/san-pham"
          class="inline-flex shrink-0 items-center justify-center gap-gutter-sm rounded-base border border-light-primary bg-light-surface px-gutter-lg py-gutter-sm font-body text-label-lg text-light-primary transition-colors duration-state-change hover:bg-light-surface-container-low"
        >
          <span>Xem tất cả sản phẩm</span>
          <app-icon name="arrow-forward" class="text-title-md" />
        </a>
      </div>
    </section>
  `,
})
export class Showroom {
  protected readonly site = SITE;
  protected readonly showrooms = SHOWROOMS;
  protected readonly crumbs: readonly Crumb[] = [
    { label: 'Trang chủ', link: '/' },
    { label: 'Hệ thống Showroom' },
  ];
}
