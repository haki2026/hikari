import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY, NAV_ITEMS, SITE, visibleNavItems } from '../../core/config/site.config';
import { ProductService } from '../../core/services/product.service';
import { OpenStatus } from '../../shared/ui/open-status/open-status';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, OpenStatus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t-4 border-brand-red bg-light-primary text-light-on-primary">
      <div
        class="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-lg px-gutter-lg pt-gutter-xl md:grid-cols-3 md:gap-gutter-xl md:px-page-margin md:pt-section"
      >
        <div class="flex flex-col gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span class="inline-flex shrink-0 rounded-base bg-white p-gutter-xs md:p-gutter-sm">
              <img src="logo.png" alt="" width="905" height="733" class="h-7 w-auto md:h-9" />
            </span>
            <span class="font-headline text-title-md font-extrabold tracking-tight text-light-on-primary md:text-headline-md">{{
              site.footerBrand
            }}</span>
          </div>
          <p class="max-w-xs text-pretty font-body text-body-sm text-light-on-primary-container">
            Gia dụng chuẩn Nhật cho cuộc sống tinh gọn.
          </p>
        </div>

        <nav aria-label="Liên kết chân trang" class="flex flex-col gap-gutter-sm">
          <h3 class="font-body text-label-lg text-light-on-primary">Sản phẩm</h3>
          @for (link of productLinks(); track link.key) {
            <a
              routerLink="/san-pham"
              [queryParams]="link.queryParams"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >{{ link.label }}</a
            >
          }
          <a
            routerLink="/bao-hanh"
            class="font-body text-body-sm text-light-on-primary-container hover:underline"
            >Bảo hành chính hãng {{ site.warrantyMonths }} tháng</a
          >
        </nav>

        <div class="flex flex-col gap-gutter-sm">
          <h3 class="font-body text-label-lg text-light-on-primary">Liên hệ tư vấn</h3>
          <a
            [href]="site.hotlineHref"
            class="font-body text-body-sm tabular-nums text-light-on-primary-container hover:underline"
            >Hotline: {{ site.hotline }}</a
          >
          @if (site.email) {
            <a
              [href]="'mailto:' + site.email"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >Email: {{ site.email }}</a
            >
          }
          <app-open-status class="font-body text-body-sm text-light-on-primary-container" />
        </div>
      </div>

      <!-- Company information -->
      <div
        class="mx-auto max-w-7xl px-gutter-lg pb-gutter-lg pt-gutter-lg md:px-page-margin md:pb-section md:pt-gutter-xl"
      >
        <div
          class="flex flex-col gap-gutter-sm border-t border-light-primary-container pt-gutter-lg"
        >
          <h2 class="font-headline text-title-md uppercase text-light-on-primary">
            {{ company.name }}
          </h2>
          <dl
            class="grid grid-cols-1 gap-x-gutter-lg gap-y-gutter-xs font-body text-body-sm text-light-on-primary-container sm:grid-cols-[max-content_1fr]"
          >
            <dt class="text-light-on-primary/70">Mã số thuế</dt>
            <dd class="tabular-nums">{{ company.taxCode }}</dd>
            <dt class="text-light-on-primary/70">Trụ sở</dt>
            <dd>{{ company.address }}</dd>
            <dt class="text-light-on-primary/70">Điện thoại</dt>
            <dd class="tabular-nums">
              <a [href]="company.phoneHref" class="hover:underline">{{ company.phone }}</a>
              @if (company.email) {
                <span> &nbsp;email: </span>
                <a [href]="'mailto:' + company.email" class="hover:underline">{{
                  company.email
                }}</a>
              }
            </dd>
            <dt class="text-light-on-primary/70">Quản lý bởi</dt>
            <dd>{{ company.managedBy }}</dd>
          </dl>
          <p class="pt-gutter-sm font-body text-label-sm text-light-on-primary/70">
            {{ site.copyright }}
          </p>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  private readonly products = inject(ProductService);

  protected readonly site = SITE;
  protected readonly company = COMPANY;

  /** "Tất cả sản phẩm", plus one link per category once there are several to choose from. */
  protected readonly productLinks = computed(() =>
    visibleNavItems(NAV_ITEMS, this.products.categoriesInUse()).filter(
      (i) => i.path === '/san-pham',
    ),
  );
}
