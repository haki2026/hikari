import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { ProductCard } from '../product-card/product-card';

/** Auto-slide speed in pixels per second. */
const SPEED = 40;
/** Mouse movement (px) before a press counts as a drag rather than a click. */
const DRAG_THRESHOLD = 5;

/**
 * A row of product cards that slides sideways on its own. It pauses while the pointer is over it or
 * focus is inside it, and it can be dragged left and right with the mouse (touch uses the native
 * swipe, the wheel and keyboard scrolling keep working). The list is rendered twice so the loop is
 * seamless in both directions; the copy is hidden from assistive technology and cannot be tabbed
 * to. With "reduce motion" on, it does not move on its own.
 */
@Component({
  selector: 'app-product-marquee',
  imports: [ProductCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  styles: `
    .viewport {
      overflow-x: auto;
      scrollbar-width: none;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      overscroll-behavior-x: contain;
    }
    .viewport::-webkit-scrollbar {
      display: none;
    }
    .viewport.dragging {
      cursor: grabbing;
    }
    .viewport.dragging .track {
      pointer-events: none;
    }
  `,
  template: `
    <div
      #viewport
      class="viewport"
      role="group"
      [attr.aria-label]="label()"
      (pointerenter)="hover = true"
      (pointerleave)="hover = false"
      (focusin)="focused = true"
      (focusout)="focused = false"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerEnd($event)"
      (pointercancel)="onPointerEnd($event)"
      (dragstart)="$event.preventDefault()"
      (click)="onClick($event)"
      (scroll)="onScroll()"
    >
      <div #track class="track flex w-max">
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

  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  protected hover = false;
  protected focused = false;

  private pos = 0;
  private selfScroll = false;
  private pressed = false;
  private dragging = false;
  private suppressClick = false;
  private startX = 0;
  private startScroll = 0;
  private frame = 0;
  private last = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (
        typeof matchMedia === 'function' &&
        matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const tick = (now: number) => {
        const dt = Math.min(now - this.last, 100) / 1000;
        this.last = now;
        if (!this.hover && !this.focused && !this.pressed) {
          this.pos += SPEED * dt;
          this.apply(this.pos);
        }
        this.frame = requestAnimationFrame(tick);
      };
      this.last = performance.now();
      this.frame = requestAnimationFrame(tick);
      destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));
    });
  }

  /** Width of one copy of the list: scrolling by this much looks identical. */
  private loopWidth(): number {
    return this.track().nativeElement.scrollWidth / 2;
  }

  /** Scroll to `value`, wrapped into [0, loopWidth). */
  private apply(value: number): void {
    const half = this.loopWidth();
    if (half <= 0) return;
    this.pos = ((value % half) + half) % half;
    const el = this.viewport().nativeElement;
    if (Math.abs(el.scrollLeft - this.pos) < 0.01) return;
    this.selfScroll = true;
    el.scrollLeft = this.pos;
  }

  /** Keeps `pos` in step with wheel, keyboard and touch scrolling, and wraps at the ends. */
  protected onScroll(): void {
    if (this.selfScroll) {
      this.selfScroll = false;
      return;
    }
    const el = this.viewport().nativeElement;
    const half = this.loopWidth();
    if (half > 0 && (el.scrollLeft >= half || el.scrollLeft <= 0)) {
      this.apply(el.scrollLeft);
    } else {
      this.pos = el.scrollLeft;
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    this.pressed = true;
    this.dragging = false;
    this.suppressClick = false;
    this.startX = event.clientX;
    this.startScroll = this.viewport().nativeElement.scrollLeft;
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.pressed) return;
    const dx = event.clientX - this.startX;
    if (!this.dragging && Math.abs(dx) > DRAG_THRESHOLD) {
      this.dragging = true;
      const el = this.viewport().nativeElement;
      el.classList.add('dragging');
      el.setPointerCapture(event.pointerId);
    }
    if (this.dragging) this.apply(this.startScroll - dx);
  }

  protected onPointerEnd(event: PointerEvent): void {
    if (!this.pressed) return;
    this.pressed = false;
    if (this.dragging) {
      this.dragging = false;
      this.suppressClick = true;
      const el = this.viewport().nativeElement;
      el.classList.remove('dragging');
      if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
    }
  }

  /** A drag must not open the product under the pointer when it ends. */
  protected onClick(event: MouseEvent): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
