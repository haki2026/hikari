import { TestBed } from '@angular/core/testing';
import { PRODUCTS } from '../data/products.data';
import { Product } from '../models/product.model';
import { FIXTURE_PRODUCTS } from '../testing/product-fixtures';
import { ProductService } from './product.service';

/** The same service logic, run against the test-only catalogue. */
class FixtureProductService extends ProductService {
  override readonly products: readonly Product[] = FIXTURE_PRODUCTS;
}

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    service = TestBed.inject(ProductService);
  });

  it('finds products by id', () => {
    for (const p of PRODUCTS) expect(service.getById(p.id)).toBe(p);
    expect(service.getById('nope')).toBeUndefined();
  });

  it('counts products per category', () => {
    expect(service.countByCategory('all')).toBe(PRODUCTS.length);
    expect(service.countByCategory('bottle')).toBe(
      PRODUCTS.filter((p) => p.category === 'bottle').length,
    );
    expect(service.countByCategory('cookware')).toBe(
      PRODUCTS.filter((p) => p.category === 'cookware').length,
    );
  });

  it('lists best sellers in rank order, at most `count` of them', () => {
    const ranked = [...PRODUCTS].sort((a, b) => a.popular - b.popular).map((p) => p.id);
    expect(service.bestSellers(PRODUCTS.length).map((p) => p.id)).toEqual(ranked);
    expect(service.bestSellers(1).map((p) => p.id)).toEqual(ranked.slice(0, 1));
  });

  it('lists the categories that have products', () => {
    expect([...service.categoriesInUse()].sort()).toEqual(
      [...new Set(PRODUCTS.map((p) => p.category))].sort(),
    );
  });

  it('never suggests the product itself', () => {
    for (const p of PRODUCTS) {
      expect(service.related(p, 4).map((r) => r.id)).not.toContain(p.id);
    }
  });
});

describe('ProductService (test catalogue)', () => {
  const service = new FixtureProductService();
  const ids = (list: Product[]) => list.map((p) => p.id);

  it('ranks best sellers by popularity, not by list order', () => {
    expect(ids(service.bestSellers(3))).toEqual(['bottle-low', 'cup-mid', 'pan-stone']);
  });

  it('suggests same-category products first, never the product itself', () => {
    const related = service.related(service.getById('bottle-low')!, 4);
    expect(related).toHaveLength(4);
    expect(ids(related)).not.toContain('bottle-low');
    // The other bottles come first, in best-seller order; other categories only fill the rest.
    expect(ids(related)).toEqual(['cup-mid', 'bottle-400', 'bottle-700', 'pan-stone']);
  });

  it('reports each category once, however many products it has', () => {
    expect([...service.categoriesInUse()].sort()).toEqual(['bottle', 'cookware']);
  });

  it('returns fewer suggestions when the catalogue is small', () => {
    expect(service.related(service.getById('bottle-low')!, 100)).toHaveLength(
      FIXTURE_PRODUCTS.length - 1,
    );
  });
});

describe('product data integrity', () => {
  it('has unique ids and SKUs', () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
    expect(new Set(PRODUCTS.map((p) => p.sku)).size).toBe(PRODUCTS.length);
  });

  it('always has a colour, a size and a size whose price matches the product price', () => {
    for (const p of PRODUCTS) {
      expect(p.colors.length, p.id).toBeGreaterThan(0);
      expect(
        p.sizes.some((s) => s.price === p.price),
        p.id,
      ).toBe(true);
    }
  });

  it('keeps unique popularity ranks', () => {
    expect(new Set(PRODUCTS.map((p) => p.popular)).size).toBe(PRODUCTS.length);
  });

  it('only references local images (no hotlinks to other sites)', () => {
    for (const p of PRODUCTS) {
      const images = [
        ...p.colors.map((c) => c.image),
        ...(p.gallery ?? []),
        ...(p.detailImages ?? []),
      ];
      for (const src of images) expect(src, p.id).not.toMatch(/^(https?:)?\/\//);
    }
  });

  it('does not invent ratings: a product without reviews has a zero rating', () => {
    for (const p of PRODUCTS) {
      if (p.reviews.length === 0 && p.reviewCount === 0) expect(p.rating, p.id).toBe(0);
    }
  });
});
