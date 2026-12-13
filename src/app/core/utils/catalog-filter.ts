import {
  CATEGORY_OPTIONS,
  FilterOption,
  MATERIAL_OPTIONS,
  PRICE_OPTIONS,
  PriceRangeId,
  SORT_OPTIONS,
  SortId,
} from '../models/catalog.model';
import { CategoryId, MaterialId, Product } from '../models/product.model';

export interface CatalogFilter {
  category: CategoryId | 'all';
  price: PriceRangeId;
  material: MaterialId | 'all';
  sort: SortId;
  query: string;
}

export const DEFAULT_FILTER: CatalogFilter = {
  category: 'all',
  price: 'all',
  material: 'all',
  sort: 'popular',
  query: '',
};

/** Query-string keys, in Vietnamese so shared links read naturally. */
export const PARAM = {
  category: 'danh-muc',
  price: 'gia',
  material: 'chat-lieu',
  sort: 'sap-xep',
  query: 'q',
} as const;

/** Lower-cases and strips Vietnamese diacritics so "binh giu nhiet" matches "Bình giữ nhiệt". */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function matchesPrice(price: number, range: PriceRangeId): boolean {
  switch (range) {
    case 'under-400':
      return price < 400000;
    case '400-700':
      return price >= 400000 && price <= 700000;
    case 'over-700':
      return price > 700000;
    default:
      return true;
  }
}

export function filterProducts(products: readonly Product[], filter: CatalogFilter): Product[] {
  const query = normalizeText(filter.query);
  const list = products.filter((p) => {
    if (filter.category !== 'all' && p.category !== filter.category) return false;
    if (filter.material !== 'all' && p.material !== filter.material) return false;
    if (!matchesPrice(p.price, filter.price)) return false;
    if (query && !normalizeText(`${p.name} ${p.spec}`).includes(query)) return false;
    return true;
  });

  switch (filter.sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    default:
      return list.sort((a, b) => a.popular - b.popular);
  }
}

/**
 * Filter options worth offering: "all", whatever the current filter selects, and the options that
 * match at least one product. Keeps dropdowns and chips free of choices that lead to nothing.
 */
export function usefulOptions<T extends string>(
  options: readonly FilterOption<T>[],
  current: T,
  isUsed: (id: T) => boolean,
): readonly FilterOption<T>[] {
  return options.filter((o) => o.id === 'all' || o.id === current || isUsed(o.id));
}

/** "Xóa bộ lọc" is shown for every filter except the sort order. */
export function hasActiveFilters(filter: CatalogFilter): boolean {
  return (
    filter.category !== 'all' ||
    filter.price !== 'all' ||
    filter.material !== 'all' ||
    filter.query.trim() !== ''
  );
}

function idFromSlug<T extends string>(
  options: readonly FilterOption<T>[],
  slug: string | null,
  fallback: T,
): T {
  if (!slug) return fallback;
  return options.find((o) => o.slug === slug)?.id ?? fallback;
}

function slugFromId<T extends string>(options: readonly FilterOption<T>[], id: T): string | null {
  const slug = options.find((o) => o.id === id)?.slug;
  return slug ? slug : null;
}

/** Reads a filter from URL params; unknown values fall back to the defaults. */
export function filterFromParams(get: (key: string) => string | null): CatalogFilter {
  return {
    category: idFromSlug(CATEGORY_OPTIONS, get(PARAM.category), DEFAULT_FILTER.category),
    price: idFromSlug(PRICE_OPTIONS, get(PARAM.price), DEFAULT_FILTER.price),
    material: idFromSlug(MATERIAL_OPTIONS, get(PARAM.material), DEFAULT_FILTER.material),
    sort: idFromSlug(SORT_OPTIONS, get(PARAM.sort), DEFAULT_FILTER.sort),
    query: get(PARAM.query)?.trim() ?? '',
  };
}

/** Serialises a filter; defaults map to `null` so the Router drops them from the URL. */
export function filterToParams(filter: CatalogFilter): Record<string, string | null> {
  return {
    [PARAM.category]: slugFromId(CATEGORY_OPTIONS, filter.category),
    [PARAM.price]: slugFromId(PRICE_OPTIONS, filter.price),
    [PARAM.material]: slugFromId(MATERIAL_OPTIONS, filter.material),
    [PARAM.sort]: slugFromId(SORT_OPTIONS, filter.sort),
    [PARAM.query]: filter.query.trim() || null,
  };
}
