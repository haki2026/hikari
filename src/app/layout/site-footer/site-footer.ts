import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="bg-light-primary text-light-on-primary">
      <!-- Tablet / desktop -->
      <div class="hidden py-section md:block">
        <div class="mx-auto grid max-w-7xl grid-cols-4 gap-gutter-xl px-page-margin">
          <div class="flex flex-col gap-gutter-sm">
            <span class="font-headline text-headline-md text-light-on-primary">{{
              site.footerBrand
            }}</span>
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
              >Hotline: {{ site.hotline }} (Miễn phí)</a
            >
            <a
              [href]="'mailto:' + site.email"
              class="font-body text-body-sm text-light-on-primary-container hover:underline"
              >Email: {{ site.email }}</a
            >
            <span class="font-body text-body-sm text-light-on-primary-container"
              >Mở cửa: {{ site.hours }}</span
            >
          </div>
        </div>
        <p
          class="mx-auto mt-gutter-xl max-w-7xl border-t border-light-primary-container px-page-margin pt-gutter-md font-body text-label-sm text-light-on-primary-container"
        >
          {{ site.copyright }}
        </p>
      </div>

      <!-- Mobile -->
      <div class="flex flex-col gap-gutter-md p-gutter-lg md:hidden">
        <div class="flex flex-col gap-gutter-xs">
          <span class="font-headline text-title-md text-light-on-primary">{{
            site.footerBrand
          }}</span>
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
          <span class="font-body text-label-sm text-light-on-primary-container">{{
            site.copyright
          }}</span>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly site = SITE;
}
