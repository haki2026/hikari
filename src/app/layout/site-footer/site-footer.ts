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
              <img
                src="logo.svg"
                alt="Hikari"
                width="1730"
                height="561"
                class="h-7 w-auto md:h-9"
              />
            </span>
          </div>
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
          <div class="flex items-center gap-gutter-sm pt-gutter-xs">
            <a
              [href]="site.facebookUrl"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook haki (mở tab mới)"
              class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] transition-transform duration-state-change hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <svg viewBox="0 0 24 24" class="h-6 w-6" aria-hidden="true" focusable="false">
                <path
                  fill="#fff"
                  d="M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.5V4.3C16.3 4.2 15.4 4 14.3 4 12 4 10.5 5.4 10.5 8v2.5H8v3h2.5V21z"
                />
              </svg>
            </a>
            <a
              [href]="site.zaloUrl"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Zalo haki (mở tab mới)"
              class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0068ff] transition-transform duration-state-change hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <svg viewBox="0 0 48 48" class="h-7 w-7" aria-hidden="true" focusable="false">
                <text
                  x="24"
                  y="30"
                  text-anchor="middle"
                  font-family="Arial, Helvetica, sans-serif"
                  font-size="17"
                  font-weight="700"
                  fill="#fff"
                >
                  Zalo
                </text>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <!-- Company information -->
      <div
        class="mx-auto max-w-7xl px-gutter-lg pb-gutter-lg pt-gutter-lg md:px-page-margin md:pb-section md:pt-gutter-xl"
      >
        <div
          class="flex flex-col gap-gutter-sm border-t border-light-primary-container pt-gutter-lg"
        >
          <p class="font-body text-label-sm text-light-on-primary/70">{{ site.copyright }}</p>
          <h2 class="font-headline text-title-md uppercase text-light-on-primary">
            {{ company.name }}
          </h2>
          <dl
            class="grid grid-cols-1 gap-x-gutter-lg gap-y-gutter-xs font-body text-body-sm text-light-on-primary-container sm:grid-cols-[max-content_1fr]"
          >
            <dt class="text-light-on-primary/70">Mã số thuế</dt>
            <dd>
              <span class="tabular-nums">{{ company.taxCode }}</span> {{ company.managedBy }}
            </dd>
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
          </dl>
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
