import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SITE, titleOf } from '../../core/config/site.config';
import { CATEGORY_LABELS, CATEGORY_OPTIONS } from '../../core/models/catalog.model';
import { Product } from '../../core/models/product.model';
import { VndPipe } from '../../core/pipes/vnd.pipe';
import { ProductService } from '../../core/services/product.service';
import { Breadcrumb, Crumb } from '../../shared/ui/breadcrumb/breadcrumb';
import { Icon } from '../../shared/ui/icon/icon';
import { OpenStatus } from '../../shared/ui/open-status/open-status';
import { ProductCard } from '../../shared/ui/product-card/product-card';

type TabId = 'desc' | 'specs' | 'reviews';

interface GalleryImage {
  src: string;
  alt: string;
  label: string;
}

/** Description photos shown before "Xem thêm"; the rest are one click away. */
const DETAIL_PREVIEW = 3;

const TABS: readonly { id: TabId; label: string }[] = [
  { id: 'desc', label: 'Mô tả sản phẩm' },
  { id: 'specs', label: 'Thông số kỹ thuật' },
  { id: 'reviews', label: 'Đánh giá' },
];

@Component({
  selector: 'app-product-detail',
  imports: [Breadcrumb, ProductCard, Icon, OpenStatus, RouterLink, VndPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKeydown($event)' },
  templateUrl: './product-detail.html',
})
export class ProductDetail {
  private readonly service = inject(ProductService);
  private readonly titleService = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  protected readonly site = SITE;

  /** Bound from the `:id` route param (withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly product = computed(() => this.service.getById(this.id()));

  // Variant / tab state resets whenever the user navigates to another product.
  protected readonly colorIndex = linkedSignal(() => {
    this.product();
    return 0;
  });
  protected readonly sizeIndex = linkedSignal(() => {
    const p = this.product();
    return Math.max(0, p?.sizes.findIndex((s) => s.price === p.price) ?? 0);
  });
  protected readonly tab = linkedSignal<TabId>(() => {
    this.product();
    return 'desc';
  });

  /**
   * Photos shown in the gallery: the full `gallery` when the product has one,
   * otherwise one photo per colour (the original behaviour).
   */
  protected readonly images = computed<readonly GalleryImage[]>(() => {
    const p = this.product();
    if (!p) return [];
    if (p.gallery?.length) {
      return p.gallery.map((src, i) => ({
        src,
        alt: `${p.name} — ảnh ${i + 1}`,
        label: `Xem ảnh ${i + 1}`,
      }));
    }
    return p.colors.map((c) => ({
      src: c.image,
      alt: `${p.name} — ${c.name}`,
      label: `Xem phiên bản ${c.name}`,
    }));
  });
  // Opens on the photo of the default colour (the first photo when it is not in the gallery).
  protected readonly imageIndex = linkedSignal(() => {
    const p = this.product();
    const first = p?.colors[0]?.image;
    return Math.max(0, first ? this.images().findIndex((img) => img.src === first) : 0);
  });

  protected readonly color = computed(() => this.product()?.colors[this.colorIndex()]);
  protected readonly mainImage = computed(
    () => this.images()[this.imageIndex()] ?? this.images()[0],
  );
  protected readonly size = computed(() => this.product()?.sizes[this.sizeIndex()]);
  protected readonly related = computed(() => {
    const p = this.product();
    return p ? this.service.related(p, 4) : [];
  });

  /** Description photos: a few at first, all of them after "Xem thêm". */
  protected readonly detailsExpanded = linkedSignal(() => {
    this.product();
    return false;
  });
  protected readonly visibleDetailImages = computed(() => {
    const all = this.product()?.detailImages ?? [];
    return this.detailsExpanded() ? all : all.slice(0, DETAIL_PREVIEW);
  });
  protected readonly hiddenDetailCount = computed(
    () => (this.product()?.detailImages?.length ?? 0) - DETAIL_PREVIEW,
  );

  // Full-screen photo viewer (click the main photo; arrows / swipe / Esc).
  protected readonly lightboxOpen = linkedSignal(() => {
    this.product();
    return false;
  });
  private readonly lightbox = viewChild<ElementRef<HTMLElement>>('lightbox');
  private readonly lightboxClose = viewChild<ElementRef<HTMLButtonElement>>('lightboxClose');
  private readonly zoomButton = viewChild<ElementRef<HTMLButtonElement>>('zoomButton');
  private touchStartX = 0;

  /** Short confirmation shown after copying a link or code (clears itself). */
  protected readonly notice = signal('');
  private noticeTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly tabs = computed(() =>
    TABS.map((t) =>
      t.id === 'reviews' ? { ...t, label: `${t.label} (${this.product()?.reviewCount ?? 0})` } : t,
    ),
  );

  protected readonly crumbs = computed<readonly Crumb[]>(() => {
    const p = this.product();
    if (!p) return [{ label: 'Trang chủ', link: '/' }, { label: 'Không tìm thấy sản phẩm' }];
    const slug = CATEGORY_OPTIONS.find((o) => o.id === p.category)?.slug ?? '';
    return [
      { label: 'Trang chủ', link: '/' },
      { label: 'Danh mục sản phẩm', link: '/san-pham' },
      {
        label: CATEGORY_LABELS[p.category],
        link: '/san-pham',
        queryParams: slug ? { 'danh-muc': slug } : undefined,
      },
      { label: p.name },
    ];
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.noticeTimer));

    // Lock page scroll while the photo viewer is open.
    effect((onCleanup) => {
      if (!this.lightboxOpen()) return;
      const body = this.document.body;
      const previous = body.style.overflow;
      body.style.overflow = 'hidden';
      onCleanup(() => (body.style.overflow = previous));
    });

    effect(() => {
      const p = this.product();
      this.titleService.setTitle(titleOf(p?.name ?? 'Không tìm thấy sản phẩm'));
      this.meta.updateTag({
        name: 'description',
        content: p ? `${p.name} — ${p.spec}. ${p.description}` : SITE.description,
      });
    });
  }

  /** Choosing a colour jumps the main photo to that colour's photo. */
  protected selectColor(index: number): void {
    this.colorIndex.set(index);
    const at = this.images().findIndex((img) => img.src === this.product()?.colors[index]?.image);
    if (at >= 0) this.imageIndex.set(at);
  }

  /** Choosing a photo that belongs to a colour also selects that colour. */
  protected selectImage(index: number): void {
    this.imageIndex.set(index);
    const at = this.product()?.colors.findIndex((c) => c.image === this.images()[index]?.src) ?? -1;
    if (at >= 0) this.colorIndex.set(at);
  }

  protected openLightbox(): void {
    this.lightboxOpen.set(true);
    afterNextRender(() => this.lightboxClose()?.nativeElement.focus(), { injector: this.injector });
  }

  protected closeLightbox(): void {
    this.lightboxOpen.set(false);
    this.zoomButton()?.nativeElement.focus();
  }

  protected stepImage(delta: number): void {
    const count = this.images().length;
    if (count > 1) this.selectImage((this.imageIndex() + delta + count) % count);
  }

  protected onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].clientX;
  }

  protected onTouchEnd(event: TouchEvent): void {
    const dx = event.changedTouches[0].clientX - this.touchStartX;
    if (Math.abs(dx) > 50) this.stepImage(dx < 0 ? 1 : -1);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.lightboxOpen()) return;
    if (event.key === 'Tab') return this.trapFocus(event);
    if (event.key === 'Escape') this.closeLightbox();
    else if (event.key === 'ArrowLeft') this.stepImage(-1);
    else if (event.key === 'ArrowRight') this.stepImage(1);
    else return;
    event.preventDefault();
  }

  /** Keeps Tab / Shift+Tab inside the open photo viewer. */
  private trapFocus(event: KeyboardEvent): void {
    const buttons = Array.from(
      this.lightbox()?.nativeElement.querySelectorAll<HTMLElement>('button') ?? [],
    );
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (!first || !last) return;
    const active = this.document.activeElement;
    if (event.shiftKey && active === first) {
      last.focus();
      event.preventDefault();
    } else if (!event.shiftKey && active === last) {
      first.focus();
      event.preventDefault();
    }
  }

  /** Phones get the native share sheet; elsewhere the page link is simply copied. */
  protected async shareLink(product: Product): Promise<void> {
    const win = this.document.defaultView;
    const url = win?.location.href ?? '';
    const nav = win?.navigator;
    if (nav?.share && win?.matchMedia?.('(pointer: coarse)').matches) {
      try {
        await nav.share({ title: product.name, url });
      } catch (error) {
        if ((error as DOMException).name !== 'AbortError') await this.copy(url, 'Đã sao chép liên kết');
      }
      return;
    }
    await this.copy(url, 'Đã sao chép liên kết');
  }

  protected copySku(sku: string): Promise<void> {
    return this.copy(sku, 'Đã sao chép mã sản phẩm');
  }

  private async copy(text: string, done: string): Promise<void> {
    try {
      await this.document.defaultView?.navigator.clipboard.writeText(text);
      this.flash(done);
    } catch {
      this.flash('Không sao chép được, vui lòng thử lại');
    }
  }

  private flash(message: string): void {
    clearTimeout(this.noticeTimer);
    this.notice.set(message);
    this.noticeTimer = setTimeout(() => this.notice.set(''), 2200);
  }

  protected selectSize(index: number): void {
    this.sizeIndex.set(index);
  }

  protected selectTab(tab: TabId): void {
    this.tab.set(tab);
  }

  protected onTabKeydown(event: KeyboardEvent): void {
    const tabs = this.tabs();
    const current = tabs.findIndex((t) => t.id === this.tab());
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    this.selectTab(tabs[next].id);
    // Roving tabindex: move focus to the newly selected tab.
    queueMicrotask(() =>
      (event.currentTarget as HTMLElement).querySelector<HTMLElement>('[aria-selected="true"]')?.focus(),
    );
  }

  protected thumbClass(active: boolean): string {
    return active
      ? 'border-2 border-light-primary'
      : 'border border-light-outline-variant hover:border-light-primary';
  }

  protected tabClass(active: boolean): string {
    return active
      ? 'border-light-primary text-light-primary'
      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface';
  }

  protected colorChipClass(active: boolean): string {
    return active
      ? 'border-light-primary bg-light-primary text-light-on-primary'
      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low';
  }

  protected sizeChipClass(active: boolean): string {
    return active
      ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low';
  }

  protected stars(rating: number): string {
    return rating.toFixed(1);
  }
}
