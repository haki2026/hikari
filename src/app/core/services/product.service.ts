import { Injectable } from '@angular/core';
import { PRODUCTS } from '../data/products.data';
import { CategoryId, Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  readonly products: readonly Product[] = PRODUCTS;

  getById(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  countByCategory(category: CategoryId | 'all'): number {
    return category === 'all'
      ? this.products.length
      : this.products.filter((p) => p.category === category).length;
  }

  /** Categories that currently have at least one product (used to hide empty ones in the UI). */
  categoriesInUse(): readonly CategoryId[] {
    return [...new Set(this.products.map((p) => p.category))];
  }

  /** Best sellers first. */
  bestSellers(count: number): Product[] {
    return [...this.products].sort((a, b) => a.popular - b.popular).slice(0, count);
  }

  /** Same-category products first (by popularity), topped up with the rest. */
  related(product: Product, count = 4): Product[] {
    const others = this.products
      .filter((p) => p.id !== product.id)
      .sort((a, b) => a.popular - b.popular);
    const sameCategory = others.filter((p) => p.category === product.category);
    const rest = others.filter((p) => p.category !== product.category);
    return [...sameCategory, ...rest].slice(0, count);
  }
}
