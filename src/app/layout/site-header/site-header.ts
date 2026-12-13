import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { CATEGORY_MENU, NavItem, SITE } from '../../core/config/site.config';
import { CATEGORY_OPTIONS } from '../../core/models/catalog.model';
import { ProductService } from '../../core/services/product.service';
import { Icon } from '../../shared/ui/icon/icon';
import { OpenStatus } from '../../shared/ui/open-status/open-status';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, Icon, OpenStatus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `sticky` must live on the host: a sticky element cannot leave its parent, and the parent of
    // the inner <header> would be this (same-height) host element.
    class: 'sticky top-0 z-30 block',
    '(document:keydown)': 'onKeydown($event)',
  },
  templateUrl: './site-header.html',
})
export class SiteHeader {
  private readonly router = inject(Router);
  private readonly products = inject(ProductService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  protected readonly site = SITE;
  /** The "Danh mục" dropdown lists every category. */
  protected readonly categoryMenu = CATEGORY_MENU;
  protected readonly categoryOpen = signal(false);

  protected readonly menuOpen = signal(false);
  protected readonly searchOpen = signal(false);

  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly drawerClose = viewChild<ElementRef<HTMLButtonElement>>('drawerClose');
  private readonly searchInputs = viewChildren<ElementRef<HTMLInputElement>>('searchInput');

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  private readonly tree = computed(() => this.router.parseUrl(this.url()));

  /** Identifies which nav item is current, e.g. "catalog:binh-giu-nhiet", "warranty". */
  protected readonly activeKey = computed(() => {
    const tree = this.tree();
    const segments = tree.root.children['primary']?.segments.map((s) => s.path) ?? [];
    if (segments[0] === 'san-pham') {
      if (segments.length > 1) {
        const product = this.products.getById(segments[1]);
        const slug = CATEGORY_OPTIONS.find((o) => o.id === product?.category)?.slug ?? '';
        return `catalog:${slug}`;
      }
      return `catalog:${tree.queryParams['danh-muc'] ?? ''}`;
    }
    if (segments[0] === 'bao-hanh') return 'warranty';
    return '';
  });

  protected readonly categoryActive = computed(() =>
    this.categoryMenu.some((item) => item.key === this.activeKey()),
  );

  private readonly query = computed<string>(() => this.tree().queryParams['q'] ?? '');

  constructor() {
    // Close the mobile drawer and the dropdown after every navigation.
    effect(() => {
      this.url();
      untracked(() => {
        this.menuOpen.set(false);
        this.categoryOpen.set(false);
      });
    });

    // Lock page scroll while the drawer is open.
    effect((onCleanup) => {
      if (!this.menuOpen()) return;
      const body = this.document.body;
      const previous = body.style.overflow;
      body.style.overflow = 'hidden';
      onCleanup(() => (body.style.overflow = previous));
    });

    // Mirror ?q= into the search boxes, but never overwrite what the user is currently typing.
    effect(() => {
      const query = this.query();
      for (const ref of this.searchInputs()) {
        const input = ref.nativeElement;
        if (this.document.activeElement !== input && input.value !== query) input.value = query;
      }
    });
  }

  protected isActive(item: NavItem): boolean {
    return this.activeKey() === item.key;
  }

  /** Closes the dropdown when keyboard focus leaves it. */
  protected onCategoryFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !(event.currentTarget as HTMLElement).contains(next)) this.categoryOpen.set(false);
  }

  protected openMenu(): void {
    this.menuOpen.set(true);
    afterNextRender(() => this.drawerClose()?.nativeElement.focus(), { injector: this.injector });
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
    this.menuButton()?.nativeElement.focus();
  }

  protected toggleSearch(): void {
    this.searchOpen.update((open) => !open);
    if (this.searchOpen()) {
      afterNextRender(() => this.searchInputs().at(-1)?.nativeElement.focus(), {
        injector: this.injector,
      });
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.categoryOpen.set(false);
      if (this.menuOpen()) this.closeMenu();
      else this.searchOpen.set(false);
      return;
    }
    // "/" jumps to the search box, like on most large sites (ignored while typing somewhere).
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    const visible = this.searchInputs().find((ref) => ref.nativeElement.offsetParent !== null);
    if (visible) visible.nativeElement.focus();
    else this.toggleSearch();
  }

  /** The search button / Enter key: the results already follow the input, so just run it once more. */
  protected onSubmit(event: Event): void {
    event.preventDefault();
    const input = (event.currentTarget as HTMLElement).querySelector('input');
    if (input) this.onSearch(input.value);
  }

  protected onSearch(value: string): void {
    const onCatalog =
      this.tree()
        .root.children['primary']?.segments.map((s) => s.path)
        .join('/') === 'san-pham';
    void this.router.navigate(['/san-pham'], {
      queryParams: { q: value.trim() || null },
      queryParamsHandling: 'merge',
      replaceUrl: onCatalog,
      // Typing in the search box on the catalogue must not jump the page back to the top.
      scroll: onCatalog ? 'manual' : 'after-transition',
    });
  }
}
