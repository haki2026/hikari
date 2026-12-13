import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/ui/icon/icon';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="mx-auto flex max-w-2xl flex-col items-center gap-gutter-md px-gutter-md py-section text-center"
    >
      <app-icon name="search-off" class="text-headline-lg text-light-on-surface-variant" />
      <p class="font-body text-label-lg text-light-secondary">Lỗi 404</p>
      <h1 class="font-headline text-headline-lg text-light-on-surface">Không tìm thấy trang</h1>
      <p class="font-body text-body-md text-light-on-surface-variant">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
      </p>
      <div class="flex flex-wrap items-center justify-center gap-gutter-sm">
        <a
          routerLink="/"
          class="inline-flex items-center justify-center rounded-base bg-light-primary px-gutter-lg py-gutter-sm font-body text-label-lg text-light-on-primary hover:bg-light-primary-container"
          >Về trang chủ</a
        >
        <a
          routerLink="/san-pham"
          class="inline-flex items-center justify-center rounded-base border border-light-primary bg-light-surface px-gutter-lg py-gutter-sm font-body text-label-lg text-light-primary hover:bg-light-surface-container-low"
          >Xem tất cả sản phẩm</a
        >
      </div>
    </section>
  `,
})
export class NotFound {}
