import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPANY, SITE } from '../../core/config/site.config';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t-4 border-brand-red bg-light-primary text-light-on-primary">
      <!-- Tablet / desktop -->
      <div class="hidden pt-section md:block">
        <div class="mx-auto grid max-w-7xl grid-cols-4 gap-gutter-xl px-page-margin">
          <div class="flex flex-col gap-gutter-sm">
            <div class="flex items-center gap-gutter-sm">
              <span class="inline-flex shrink-0 rounded-base bg-white p-gutter-sm">
                <img src="logo.png" alt="" width="905" height="733" class="h-9 w-auto" />
              </span>
              <span class="font-headline text-headline-md text-light-on-primary">{{
                site.footerBrand
              }}</span>
            </div>
            <p class="text-pretty font-body text-body-sm text-light-on-primary-container">
              Gia dụng chuẩn Nhật cho cuộc sống tinh gọn. Trang giới thiệu dòng bình giữ nhiệt Inox
              304 và nồi chảo chống dính.
            </p>
          </div>

          <div class="flex flex-col gap-gutter-sm">
            <h3 class="font-body text-label-lg text-light-on-primary">Danh mục giới thiệu</h3>
            <a
              routerLink="/san-pham"
              [queryParams]="{ 'danh-muc': 'binh-giu-nhiet' }"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >Bình giữ nhiệt Inox 304</a
            >
            <a
              routerLink="/san-pham"
              [queryParams]="{ 'danh-muc': 'noi-chao', 'chat-lieu': 'van-da' }"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >Chảo chống dính vân đá</a
            >
            <a
              routerLink="/san-pham"
              [queryParams]="{ 'danh-muc': 'noi-chao', 'chat-lieu': 'inox-304' }"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >Nồi Inox 3 đáy nguyên khối</a
            >
          </div>

          <div class="flex flex-col gap-gutter-sm">
            <h3 class="font-body text-label-lg text-light-on-primary">Thông tin &amp; Bảo hành</h3>
            <a
              routerLink="/bao-hanh"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >Bảo hành chính hãng {{ site.warrantyMonths }} tháng</a
            >
            <a
              routerLink="/showroom"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >Hệ thống Showroom Hà Nội &amp; TP.HCM</a
            >
            <span class="font-body text-body-sm text-light-on-primary-container"
              >Tiêu chuẩn chất liệu an toàn</span
            >
          </div>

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
            <span class="font-body text-body-sm text-light-on-primary-container"
              >Mở cửa: {{ site.hours }}</span
            >
          </div>
        </div>
      </div>

      <!-- Mobile -->
      <div class="flex flex-col gap-gutter-md px-gutter-lg pt-gutter-lg md:hidden">
        <div class="flex flex-col gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span class="inline-flex shrink-0 rounded-base bg-white p-gutter-xs">
              <img src="logo.png" alt="" width="905" height="733" class="h-7 w-auto" />
            </span>
            <span class="font-headline text-title-md text-light-on-primary">{{
              site.footerBrand
            }}</span>
          </div>
          <p class="text-pretty font-body text-body-sm text-light-on-primary-container">
            Trang giới thiệu bình giữ nhiệt Inox 304 và nồi chảo chuẩn Nhật.
          </p>
        </div>
        <div
          class="flex flex-col gap-gutter-xs border-t border-light-primary-container pt-gutter-sm"
        >
          <span class="font-body text-body-sm tabular-nums text-light-on-primary-container">
            <a routerLink="/showroom" class="underline">Showroom Hà Nội &amp; TP.HCM</a> •
            <a [href]="site.hotlineHref" class="underline">Hotline: {{ site.hotline }}</a>
          </span>
          <a
            routerLink="/bao-hanh"
            class="font-body text-body-sm text-light-on-primary-container underline"
            >Bảo hành chính hãng {{ site.warrantyMonths }} tháng</a
          >
        </div>
      </div>

      <!-- Company information (all breakpoints) -->
      <div
        class="mx-auto max-w-7xl px-gutter-lg pb-gutter-lg pt-gutter-lg md:px-page-margin md:pb-section md:pt-gutter-xl"
      >
        <div class="flex flex-col gap-gutter-sm border-t border-light-primary-container pt-gutter-lg">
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
  protected readonly site = SITE;
  protected readonly company = COMPANY;
}
