import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import {
  CATEGORY_OPTIONS,
  FilterOption,
  MATERIAL_OPTIONS,
  PRICE_OPTIONS,
  PriceRangeId,
  SORT_OPTIONS,
  SortId,
} from '../../core/models/catalog.model';
import { CategoryId, MaterialId } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import {
  CatalogFilter,
  filterFromParams,
  filterProducts,
  filterToParams,
  hasActiveFilters,
  matchesPrice,
  usefulOptions,
} from '../../core/utils/catalog-filter';
import { Breadcrumb, Crumb } from '../../shared/ui/breadcrumb/breadcrumb';
import { Dropdown } from '../../shared/ui/dropdown/dropdown';
import { Icon } from '../../shared/ui/icon/icon';
import { ProductCard } from '../../shared/ui/product-card/product-card';

@Component({
  selector: 'app-catalog',
  imports: [Breadcrumb, ProductCard, Dropdown, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog.html',
})
export class Catalog {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ProductService);

  protected readonly site = SITE;
  protected readonly sorts = SORT_OPTIONS;
  protected readonly crumbs: readonly Crumb[] = [
    { label: 'Trang chủ', link: '/' },
    { label: 'Danh mục sản phẩm' },
  ];

  /** Mobile only: collapsible "Lọc theo giá & chất liệu" panel. */
  protected readonly panelOpen = signal(false);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  /** The URL is the single source of truth for the filter state (shareable / back-button friendly). */
  protected readonly filter = computed(() => filterFromParams((key) => this.params().get(key)));
  protected readonly results = computed(() => filterProducts(this.service.products, this.filter()));
  protected readonly hasFilters = computed(() => hasActiveFilters(this.filter()));

  /**
   * Choices are derived from the catalogue itself: a category, price band or material with no
   * product (and not currently selected) is not offered, and a filter that cannot split the list
   * (fewer than two real choices) is hidden altogether.
   */
  protected readonly categories = computed(() => {
    const inUse = this.service.categoriesInUse();
    return usefulOptions(
      CATEGORY_OPTIONS,
      this.filter().category,
      (id) => id !== 'all' && inUse.includes(id),
    );
  });
  protected readonly prices = computed(() =>
    usefulOptions(PRICE_OPTIONS, this.filter().price, (id) =>
      this.service.products.some((p) => matchesPrice(p.price, id)),
    ),
  );
  protected readonly materials = computed(() =>
    usefulOptions(MATERIAL_OPTIONS, this.filter().material, (id) =>
      this.service.products.some((p) => p.material === id),
    ),
  );
  protected readonly showCategories = computed(() => this.categories().length > 2);
  protected readonly showPrices = computed(() => this.prices().length > 2);
  protected readonly showMaterials = computed(() => this.materials().length > 2);
  /** Sorting and filtering only matter when there is more than one product. */
  protected readonly showControls = computed(() => this.service.products.length > 1);

  /** The page title follows the selected category. */
  protected readonly heading = computed(
    () => CATEGORY_OPTIONS.find((o) => o.id === this.filter().category)?.label ?? 'Tất cả sản phẩm',
  );

  protected readonly categoryCounts = computed(() => ({
    all: this.service.countByCategory('all'),
    bottle: this.service.countByCategory('bottle'),
    cookware: this.service.countByCategory('cookware'),
    appliance: this.service.countByCategory('appliance'),
  }));

  protected readonly priceLabel = computed(
    () => `Giá: ${this.labelOf(PRICE_OPTIONS, this.filter().price, 'Tất cả')}`,
  );
  protected readonly materialLabel = computed(
    () => `Chất liệu: ${this.labelOf(MATERIAL_OPTIONS, this.filter().material, 'Tất cả')}`,
  );
  protected readonly sortLabel = computed(
    () => `Sắp xếp: ${this.labelOf(this.sorts, this.filter().sort)}`,
  );
  protected readonly sortShortLabel = computed(
    () => this.sorts.find((o) => o.id === this.filter().sort)?.short ?? '',
  );

  protected chipClass(active: boolean): string {
    return active
      ? 'border-light-primary bg-light-primary text-light-on-primary'
      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low';
  }

  protected setCategory(id: CategoryId | 'all'): void {
    this.update({ category: id });
  }
  protected setPrice(id: string): void {
    this.update({ price: id as PriceRangeId });
  }
  protected setMaterial(id: string): void {
    this.update({ material: id as MaterialId | 'all' });
  }
  protected setSort(id: string): void {
    this.update({ sort: id as SortId });
  }

  protected reset(): void {
    this.update({ category: 'all', price: 'all', material: 'all', query: '' });
  }

  private update(patch: Partial<CatalogFilter>): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: filterToParams({ ...this.filter(), ...patch }),
      queryParamsHandling: 'merge',
      // Changing a filter must not jump the page back to the top.
      scroll: 'manual',
    });
  }

  private labelOf<T extends string>(
    options: readonly FilterOption<T>[],
    id: T,
    allLabel?: string,
  ): string {
    const option = options.find((o) => o.id === id);
    if (!option) return '';
    return id === 'all' && allLabel ? allLabel : option.label;
  }
}
