import { FIXTURE_PRODUCTS as PRODUCTS } from '../testing/product-fixtures';
import {
  CatalogFilter,
  DEFAULT_FILTER,
  filterFromParams,
  filterProducts,
  filterToParams,
  hasActiveFilters,
  matchesPrice,
  normalizeText,
  usefulOptions,
} from './catalog-filter';
import { MATERIAL_OPTIONS, PRICE_OPTIONS } from '../models/catalog.model';

const filter = (patch: Partial<CatalogFilter>): CatalogFilter => ({ ...DEFAULT_FILTER, ...patch });
const ids = (patch: Partial<CatalogFilter>) => filterProducts(PRODUCTS, filter(patch)).map((p) => p.id);
const byPopularity = [...PRODUCTS].sort((a, b) => a.popular - b.popular);

describe('filterProducts', () => {
  it('returns every product by best-seller rank by default', () => {
    expect(ids({})).toEqual(byPopularity.map((p) => p.id));
  });

  it('filters by category', () => {
    expect(ids({ category: 'bottle' })).toEqual(
      byPopularity.filter((p) => p.category === 'bottle').map((p) => p.id),
    );
    expect(ids({ category: 'cookware' })).toEqual(
      byPopularity.filter((p) => p.category === 'cookware').map((p) => p.id),
    );
  });

  it('filters by material', () => {
    expect(ids({ material: 'ceramic' })).toEqual(['saucepan-ceramic']);
    expect(ids({ material: 'stone' })).toEqual(['pan-stone', 'set-stone']);
  });

  it('uses the price boundaries of the design (400.000 and 700.000 are in the middle range)', () => {
    const under = ids({ price: 'under-400' });
    expect(under).toEqual(['bottle-low', 'saucepan-ceramic']);
    expect(under).not.toContain('bottle-400');
    expect(ids({ price: '400-700' })).toEqual(
      byPopularity.filter((p) => p.price >= 400_000 && p.price <= 700_000).map((p) => p.id),
    );
    expect(ids({ price: '400-700' })).toEqual(['cup-mid', 'pan-stone', 'bottle-400', 'bottle-700']);
    expect(ids({ price: 'over-700' })).toEqual(['pot-inox', 'set-stone']);
  });

  it('combines filters and returns an empty list when nothing matches', () => {
    expect(ids({ category: 'cookware', price: 'under-400' })).toEqual(['saucepan-ceramic']);
    expect(ids({ category: 'bottle', material: 'stone' })).toEqual([]);
  });

  it('sorts by price', () => {
    const asc = filterProducts(PRODUCTS, filter({ sort: 'price-asc' })).map((p) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = filterProducts(PRODUCTS, filter({ sort: 'price-desc' })).map((p) => p.price);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it('searches names without caring about case or Vietnamese diacritics', () => {
    expect(ids({ query: 'CHAO CHONG DINH' })).toEqual(['pan-stone']);
    const withDiacritics = ids({ query: 'bình giữ nhiệt' });
    expect(withDiacritics).toEqual(['bottle-low', 'bottle-400', 'bottle-700']);
    expect(withDiacritics).not.toContain('cup-mid'); // "Ly giữ nhiệt", not a "bình"
    expect(ids({ query: 'binh giu nhiet' })).toEqual(withDiacritics);
    expect(ids({ query: 'khong co san pham nay' })).toEqual([]);
  });

  it('does not mutate the source list', () => {
    const before = PRODUCTS.map((p) => p.id);
    filterProducts(PRODUCTS, filter({ sort: 'price-desc' }));
    expect(PRODUCTS.map((p) => p.id)).toEqual(before);
  });
});

describe('usefulOptions', () => {
  const used = (list: typeof PRODUCTS) => (id: string) => list.some((p) => p.material === id);
  const only = (...ids: string[]) => PRODUCTS.filter((p) => ids.includes(p.id));

  it('keeps "all" and the options that match a product, and drops the rest', () => {
    const options = usefulOptions(MATERIAL_OPTIONS, 'all', used(only('bottle-low', 'pan-stone')));
    expect(options.map((o) => o.id)).toEqual(['all', 'inox', 'stone']);
  });

  it('keeps the currently selected option even when nothing matches it', () => {
    const options = usefulOptions(MATERIAL_OPTIONS, 'ceramic', used(only('bottle-low')));
    expect(options.map((o) => o.id)).toEqual(['all', 'inox', 'ceramic']);
  });

  it('works for price bands through matchesPrice', () => {
    const cheap = only('bottle-low', 'saucepan-ceramic');
    const options = usefulOptions(PRICE_OPTIONS, 'all', (id) =>
      cheap.some((p) => matchesPrice(p.price, id)),
    );
    expect(options.map((o) => o.id)).toEqual(['all', 'under-400']);
  });
});

describe('normalizeText', () => {
  it('strips diacritics, including đ', () => {
    expect(normalizeText('  Đáy Từ Nguyên Khối ')).toBe('day tu nguyen khoi');
  });
});

describe('hasActiveFilters', () => {
  it('ignores the sort order but counts every other filter', () => {
    expect(hasActiveFilters(DEFAULT_FILTER)).toBe(false);
    expect(hasActiveFilters(filter({ sort: 'price-asc' }))).toBe(false);
    expect(hasActiveFilters(filter({ category: 'bottle' }))).toBe(true);
    expect(hasActiveFilters(filter({ price: 'over-700' }))).toBe(true);
    expect(hasActiveFilters(filter({ material: 'inox' }))).toBe(true);
    expect(hasActiveFilters(filter({ query: 'abc' }))).toBe(true);
    expect(hasActiveFilters(filter({ query: '   ' }))).toBe(false);
  });
});

describe('query params', () => {
  const read = (params: Record<string, string>) => filterFromParams((k) => params[k] ?? null);

  it('reads Vietnamese slugs', () => {
    expect(
      read({
        'danh-muc': 'noi-chao',
        gia: 'duoi-400',
        'chat-lieu': 'van-da',
        'sap-xep': 'gia-giam',
        q: ' chảo ',
      }),
    ).toEqual({
      category: 'cookware',
      price: 'under-400',
      material: 'stone',
      sort: 'price-desc',
      query: 'chảo',
    });
  });

  it('falls back to defaults for missing or unknown values', () => {
    expect(read({})).toEqual(DEFAULT_FILTER);
    expect(read({ 'danh-muc': 'khong-co', gia: 'x', 'chat-lieu': '?', 'sap-xep': '!' })).toEqual(
      DEFAULT_FILTER,
    );
  });

  it('serialises defaults as null so the Router drops them from the URL', () => {
    expect(filterToParams(DEFAULT_FILTER)).toEqual({
      'danh-muc': null,
      gia: null,
      'chat-lieu': null,
      'sap-xep': null,
      q: null,
    });
  });

  it('round-trips a filter', () => {
    const original = filter({ category: 'bottle', price: '400-700', material: 'inox', sort: 'price-asc', query: 'binh giu nhiet' });
    const params = filterToParams(original);
    expect(filterFromParams((k) => params[k] ?? null)).toEqual(original);
  });
});
