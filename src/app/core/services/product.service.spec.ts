import { TestBed } from '@angular/core/testing';
import { PRODUCTS } from '../data/products.data';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    service = TestBed.inject(ProductService);
  });

  it('finds products by id', () => {
    expect(service.getById('hanabi-750')?.name).toBe('Bình giữ nhiệt Kanso Hanabi 750ml');
    expect(service.getById('nope')).toBeUndefined();
  });

  it('counts products per category', () => {
    expect(service.countByCategory('all')).toBe(PRODUCTS.length);
    expect(service.countByCategory('bottle')).toBe(PRODUCTS.filter((p) => p.category === 'bottle').length);
    expect(service.countByCategory('cookware')).toBe(PRODUCTS.filter((p) => p.category === 'cookware').length);
  });

  it('lists best sellers in rank order', () => {
    expect(service.bestSellers(3).map((p) => p.id)).toEqual(['hanabi-750', 'hanabi-1200', 'omi-pan-26']);
  });

  it('suggests same-category products first, never the product itself', () => {
    const related = service.related(service.getById('hanabi-750')!, 4);
    expect(related).toHaveLength(4);
    expect(related.map((p) => p.id)).not.toContain('hanabi-750');
    // The other bottles come first, in best-seller order; products of other categories only fill the rest.
    expect(related.slice(0, 3).map((p) => p.id)).toEqual(['hanabi-1200', 'fuji-500', 'hanabi-420']);
    const otherBottles = PRODUCTS.filter((p) => p.category === 'bottle' && p.id !== 'hanabi-750').length;
    expect(related.filter((p) => p.category === 'bottle')).toHaveLength(Math.min(4, otherBottles));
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
      expect(p.sizes.some((s) => s.price === p.price), p.id).toBe(true);
    }
  });

  it('keeps unique popularity ranks', () => {
    expect(new Set(PRODUCTS.map((p) => p.popular)).size).toBe(PRODUCTS.length);
  });
});
