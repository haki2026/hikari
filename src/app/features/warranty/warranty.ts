import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { Breadcrumb, Crumb } from '../../shared/ui/breadcrumb/breadcrumb';
import { Icon } from '../../shared/ui/icon/icon';
import { IconName } from '../../shared/ui/icon/icons';

interface Highlight {
  icon: IconName;
  title: string;
  text: string;
}

@Component({
  selector: 'app-warranty',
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
          <app-icon name="workspace-premium" class="text-body-md" />
          Chính sách bảo hành
        </span>
        <h1 class="text-balance font-headline text-display-lg-mobile text-light-primary lg:text-display-lg">
          Bảo hành chính hãng {{ site.warrantyMonths }} tháng
        </h1>
        <p class="text-pretty font-body text-body-md text-light-on-surface-variant">
          Sản phẩm {{ site.brand }} được bảo hành chính hãng {{ site.warrantyMonths }} tháng. Với bình
          và ly giữ nhiệt, bảo hành áp dụng cho khả năng giữ nhiệt chân không.
        </p>
      </div>

      <ul class="mt-gutter-xl grid grid-cols-1 gap-gutter-md md:grid-cols-3 lg:gap-gutter-lg">
        @for (item of highlights; track item.title) {
          <li
            class="flex flex-col gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface p-gutter-lg"
          >
            <span
              class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container"
            >
              <app-icon [name]="item.icon" class="text-2xl" />
            </span>
            <h2 class="font-body text-title-md text-light-primary">{{ item.title }}</h2>
            <p class="text-pretty font-body text-body-sm text-light-on-surface-variant">{{ item.text }}</p>
          </li>
        }
      </ul>

      <div class="mt-section grid grid-cols-1 gap-gutter-xl lg:grid-cols-2">
        <div class="flex flex-col gap-gutter-md">
          <h2 class="font-headline text-headline-md text-light-on-surface">Quy trình bảo hành</h2>
          <ol class="flex flex-col gap-gutter-md">
            @for (step of steps; track step.title; let i = $index) {
              <li class="flex items-start gap-gutter-md">
                <span
                  class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-light-primary font-body text-label-lg text-light-on-primary"
                  >{{ i + 1 }}</span
                >
                <div class="flex flex-col gap-gutter-xs">
                  <h3 class="font-body text-title-md text-light-on-surface">{{ step.title }}</h3>
                  <p class="text-pretty font-body text-body-md text-light-on-surface-variant">{{ step.text }}</p>
                </div>
              </li>
            }
          </ol>
        </div>

        <div
          class="flex flex-col gap-gutter-sm self-start rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-lg"
        >
          <h2 class="font-headline text-headline-md text-light-on-surface">Trường hợp không bảo hành</h2>
          <ul class="flex flex-col gap-gutter-sm">
            @for (item of exclusions; track item) {
              <li class="flex items-start gap-gutter-sm text-light-on-surface">
                <app-icon name="info" class="mt-0.5 text-title-md text-light-primary" />
                <span class="font-body text-body-md">{{ item }}</span>
              </li>
            }
          </ul>
        </div>
      </div>

      <p
        class="mt-gutter-xl max-w-3xl text-pretty rounded-md border border-dashed border-light-outline-variant p-gutter-md font-body text-body-sm text-light-on-surface-variant"
      >
        Điều kiện bảo hành chi tiết áp dụng theo phiếu bảo hành đi kèm từng sản phẩm. Vui lòng gọi
        {{ site.hotline }} hoặc đến Showroom để được xác nhận.
      </p>

      <div class="mt-gutter-lg flex flex-wrap items-center gap-gutter-sm">
        <a
          [href]="site.hotlineHref"
          class="inline-flex items-center justify-center gap-gutter-xs rounded-base bg-light-primary px-gutter-lg py-gutter-sm font-body text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container"
        >
          <app-icon name="call" class="text-title-md" />
          <span>Tổng đài: {{ site.hotline }}</span>
        </a>
        <a
          routerLink="/showroom"
          class="inline-flex items-center justify-center gap-gutter-xs rounded-base border border-light-primary bg-light-surface px-gutter-lg py-gutter-sm font-body text-label-lg text-light-primary transition-colors duration-state-change hover:bg-light-surface-container-low"
        >
          <app-icon name="storefront" class="text-title-md" />
          <span>Tìm Showroom</span>
        </a>
      </div>
    </section>
  `,
})
export class Warranty {
  protected readonly site = SITE;
  protected readonly crumbs: readonly Crumb[] = [
    { label: 'Trang chủ', link: '/' },
    { label: 'Bảo hành' },
  ];

  protected readonly highlights: readonly Highlight[] = [
    {
      icon: 'workspace-premium',
      title: `${SITE.warrantyMonths} tháng chính hãng`,
      text: 'Áp dụng cho sản phẩm chính hãng Kanso Home mua tại hệ thống phân phối và Showroom.',
    },
    {
      icon: 'thermostat',
      title: 'Giữ nhiệt chân không',
      text: 'Với bình và ly giữ nhiệt, bảo hành áp dụng cho khả năng giữ nhiệt chân không.',
    },
    {
      icon: 'storefront',
      title: 'Hỗ trợ tại Showroom',
      text: 'Mang sản phẩm đến Showroom Hà Nội hoặc TP. Hồ Chí Minh để được kiểm tra và hỗ trợ.',
    },
  ];

  protected readonly steps = [
    {
      title: 'Liên hệ tổng đài',
      text: `Gọi ${SITE.hotline} (miễn phí) để mô tả tình trạng sản phẩm và được hướng dẫn.`,
    },
    {
      title: 'Mang sản phẩm đến Showroom',
      text: 'Mang theo sản phẩm và phiếu bảo hành (hoặc thông tin mua hàng) đến Showroom gần nhất.',
    },
    {
      title: 'Kiểm tra và xác nhận',
      text: 'Nhân viên kiểm tra sản phẩm và xác nhận lỗi có thuộc phạm vi bảo hành hay không.',
    },
    {
      title: 'Xử lý bảo hành',
      text: 'Sản phẩm được sửa chữa hoặc đổi theo chính sách bảo hành chính hãng.',
    },
  ];

  protected readonly exclusions = [
    'Sản phẩm hết thời hạn bảo hành.',
    'Hư hỏng do va đập, rơi móp hoặc sử dụng sai hướng dẫn.',
    'Sản phẩm bị tự ý sửa chữa, tháo rời hoặc can thiệp bởi đơn vị không được ủy quyền.',
    'Hao mòn tự nhiên, trầy xước bề mặt trong quá trình sử dụng.',
  ];
}
