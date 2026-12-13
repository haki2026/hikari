import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { VndPipe } from '../../../core/pipes/vnd.pipe';
import { Icon } from '../icon/icon';

/**
 * Product card used by the catalogue, the home page and "related products".
 * - `full`: spec line, rating and an explicit "Xem chi tiết" button (catalogue design).
 * - `compact`: name + price only, the whole card is one link (related products design).
 */
@Component({
  selector: 'app-product-card',
  imports: [RouterLink, VndPipe, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
  template: `
    <article
      class="relative flex h-full flex-col overflow-hidden rounded-md border border-light-outline-variant bg-light-surface transition-colors duration-state-change ease-state-change hover:border-light-primary focus-within:border-light-primary"
    >
      <div class="relative aspect-square overflow-hidden bg-light-surface-container-low">
        <span
          class="absolute left-gutter-xs top-gutter-xs z-10 rounded-full bg-light-secondary-container px-gutter-sm py-gutter-xs font-body text-label-sm text-light-on-secondary-container sm:left-gutter-sm sm:top-gutter-sm"
          >{{ product().badge }}</span
        >
        <img
          [src]="product().colors[0].image"
          [alt]="product().name"
          width="800"
          height="800"
          loading="lazy"
          class="h-full w-full object-cover"
        />
      </div>

      <div class="flex flex-1 flex-col justify-between gap-gutter-xs p-gutter-sm sm:gap-gutter-sm sm:p-gutter-md">
        <div class="flex flex-col gap-gutter-xs">
          <h3 class="line-clamp-2 font-body text-label-lg text-light-on-surface sm:text-title-md">
            @if (variant() === 'compact') {
              <a
                [routerLink]="['/san-pham', product().id]"
                class="outline-none after:absolute after:inset-0 after:content-['']"
                >{{ product().name }}</a
              >
            } @else {
              {{ product().name }}
            }
          </h3>
          @if (variant() === 'full') {
            <p class="font-body text-label-sm text-light-on-surface-variant sm:text-body-sm">
              {{ product().spec }}
            </p>
            @if (product().reviewCount > 0) {
              <div class="hidden items-center gap-gutter-xs text-light-on-surface-variant sm:flex">
                <app-icon name="star-fill" class="text-body-md text-light-primary" />
                <span class="font-body text-label-sm tabular-nums text-light-on-surface">{{
                  product().rating.toFixed(1)
                }}</span>
                <span class="font-body text-body-sm tabular-nums"
                  >({{ product().reviewCount }} nhận xét)</span
                >
              </div>
            }
          }
        </div>

        <div class="flex flex-col gap-gutter-xs pt-gutter-xs sm:gap-gutter-sm">
          <div class="flex items-baseline justify-between gap-gutter-xs tabular-nums">
            <span class="font-body text-label-sm text-light-on-surface-variant sm:text-body-sm">
              <span class="sm:hidden">Tham khảo</span>
              <span class="hidden sm:inline">{{
                variant() === 'full' ? 'Giá tham khảo' : 'Tham khảo'
              }}</span>
            </span>
            <span class="font-body text-label-lg text-light-primary sm:text-title-md">{{
              product().price | vnd
            }}</span>
          </div>
          @if (variant() === 'full') {
            <a
              [routerLink]="['/san-pham', product().id]"
              [attr.aria-label]="'Xem chi tiết ' + product().name"
              class="inline-flex w-full items-center justify-center gap-gutter-xs rounded-base border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-label-sm text-light-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary sm:gap-gutter-sm sm:px-gutter-md sm:py-gutter-sm sm:text-label-lg"
            >
              <span>Xem chi tiết</span>
              <app-icon name="arrow-forward" class="text-body-md sm:text-title-md" />
            </a>
          }
        </div>
      </div>
    </article>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly variant = input<'full' | 'compact'>('full');
}
