import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { ProductCard } from '../product-card/product-card';

/**
 * A row of product cards that slides sideways on its own and pauses on hover or focus. The list is
 * rendered twice so the loop is seamless; the copy is hidden from assistive technology and cannot
 * be tabbed to. With "reduce motion" on, the animation is off and the row can be scrolled by hand.
 */
@Component({
  selector: 'app-product-marquee',
  imports: [ProductCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  styles: `
    .viewport {
      overflow: hidden;
    }
    .track {
      display: flex;
      width: max-content;
      animation: product-slide var(--duration, 40s) linear infinite;
    }
    .viewport:hover .track,
    .viewport:focus-within .track {
      animation-play-state: paused;
    }
    @keyframes product-slide {
      to {
        transform: translateX(-50%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .viewport {
        overflow-x: auto;
      }
      .track {
        animation: none;
      }
    }
  `,
  template: `
    <div class="viewport" role="group" [attr.aria-label]="label()">
      <div class="track" [style.--duration.s]="products().length * 5">
        @for (copy of copies; track copy) {
          <ul
            class="flex shrink-0 gap-gutter-sm pr-gutter-sm lg:gap-gutter-lg lg:pr-gutter-lg"
            [attr.aria-hidden]="copy === 1 ? 'true' : null"
            [attr.inert]="copy === 1 ? '' : null"
          >
            @for (product of products(); track product.id) {
              <li class="flex w-44 shrink-0 sm:w-56 lg:w-64">
                <app-product-card [product]="product" class="w-full" />
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class ProductMarquee {
  readonly products = input.required<readonly Product[]>();
  readonly label = input('Sản phẩm nổi bật');
  protected readonly copies = [0, 1];
}
