import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnnouncementBar } from './layout/announcement-bar/announcement-bar';
import { SiteFooter } from './layout/site-footer/site-footer';
import { SiteHeader } from './layout/site-header/site-header';
import { BackToTop } from './shared/ui/back-to-top/back-to-top';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AnnouncementBar, SiteHeader, SiteFooter, BackToTop],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-screen flex-col' },
  template: `
    <a
      href="#main"
      (click)="skipToContent($event)"
      class="sr-only focus:not-sr-only focus:fixed focus:left-gutter-md focus:top-gutter-md focus:z-50 focus:rounded-base focus:bg-light-primary focus:px-gutter-md focus:py-gutter-sm focus:text-light-on-primary"
      >Bỏ qua, tới nội dung chính</a
    >
    <app-announcement-bar />
    <app-site-header />
    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <router-outlet />
    </main>
    <app-site-footer />
    <app-back-to-top />
  `,
})
export class App {
  private readonly document = inject(DOCUMENT);

  /** A plain `href="#main"` would resolve against <base href> and reload the home page. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.document.getElementById('main')?.focus();
  }
}
