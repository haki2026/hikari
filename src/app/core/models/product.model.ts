export type CategoryId = 'bottle' | 'cookware' | 'appliance';
export type MaterialId = 'inox' | 'stone' | 'ceramic' | 'nonstick' | 'electric';

export interface ProductColor {
  name: string;
  /** Path relative to <base href>, e.g. "images/products/binh-giu-nhiet-fuji-pace/gallery-01.png". */
  image: string;
}

export interface ProductSize {
  label: string;
  price: number;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface Review {
  author: string;
  rating: number;
  text: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  /** e.g. "Dòng Hanabi • Inox 304" */
  line: string;
  /** One-line spec shown on cards. */
  spec: string;
  badge: string;
  category: CategoryId;
  material: MaterialId;
  /** Reference price in VND (the default size's price). */
  price: number;
  rating: number;
  reviewCount: number;
  /** 1 = best seller. */
  popular: number;
  /** Always at least one entry; the first is the default and drives the card image. */
  colors: readonly ProductColor[];
  /** Always at least one entry. */
  sizes: readonly ProductSize[];
  /**
   * Every product photo (the first is the main one, colour photos included).
   * Paths are relative to <base href>. When absent, the gallery falls back to `colors`.
   */
  gallery?: readonly string[];
  /** Photos from the product description, shown in order under the description text. */
  detailImages?: readonly string[];
  headline: string;
  description: string;
  highlights: readonly string[];
  /** The "Thông số nổi bật" card. */
  keySpecs: readonly SpecRow[];
  /** The "Thông số kỹ thuật" tab. */
  specs: readonly SpecRow[];
  /** Customer reviews that are actually available; may be empty. */
  reviews: readonly Review[];
}
