import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Icon } from '../icon/icon';

/** Appears by itself once the page has been scrolled a good way down. */
@Component({
  selector: 'app-back-to-top',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    @if (visible()) {
      <button
        type="button"
        aria-label="Lên đầu trang"
        (click)="toTop()"
        class="fixed bottom-gutter-lg right-gutter-md z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-light-primary shadow-md transition-colors duration-state-change hover:bg-light-surface-container-low lg:right-gutter-lg"
      >
        <app-icon name="arrow-forward" class="-rotate-90 text-title-md" />
      </button>
    }
  `,
})
export class BackToTop {
  private readonly window = inject(DOCUMENT).defaultView;

  protected readonly visible = signal(false);

  protected onScroll(): void {
    this.visible.set((this.window?.scrollY ?? 0) > 600);
  }

  protected toTop(): void {
    // Smooth scrolling (and its reduced-motion opt-out) is handled by the global CSS.
    this.window?.scrollTo({ top: 0 });
  }
}
