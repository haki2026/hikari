import { Product } from '../models/product.model';

type FixtureInput = Pick<Product, 'id' | 'name' | 'category' | 'material' | 'price' | 'popular'>;

/** Builds a minimal valid product for unit tests. Never shown on the site. */
export const makeProduct = (input: FixtureInput): Product => ({
  sku: input.id.toUpperCase(),
  line: '',
  spec: '',
  badge: '',
  rating: 0,
  reviewCount: 0,
  colors: [{ name: 'Mặc định', image: 'images/products/test.png' }],
  sizes: [{ label: 'Tiêu chuẩn', price: input.price }],
  headline: '',
  description: '',
  highlights: [],
  keySpecs: [],
  specs: [],
  reviews: [],
  ...input,
});

/**
 * Test-only catalogue covering every category, material and price band (including the 400.000₫ and
 * 700.000₫ boundaries). Deliberately NOT sorted by popularity.
 */
export const FIXTURE_PRODUCTS: readonly Product[] = [
  makeProduct({
    id: 'set-stone',
    name: 'Bộ nồi chảo mẫu F',
    category: 'cookware',
    material: 'stone',
    price: 1_699_000,
    popular: 6,
  }),
  makeProduct({
    id: 'bottle-low',
    name: 'Bình giữ nhiệt mẫu A',
    category: 'bottle',
    material: 'inox',
    price: 349_000,
    popular: 1,
  }),
  makeProduct({
    id: 'pot-inox',
    name: 'Nồi inox mẫu D',
    category: 'cookware',
    material: 'inox',
    price: 890_000,
    popular: 4,
  }),
  makeProduct({
    id: 'cup-mid',
    name: 'Ly giữ nhiệt mẫu B',
    category: 'bottle',
    material: 'inox',
    price: 569_000,
    popular: 2,
  }),
  makeProduct({
    id: 'bottle-700',
    name: 'Bình giữ nhiệt mẫu H',
    category: 'bottle',
    material: 'inox',
    price: 700_000,
    popular: 8,
  }),
  makeProduct({
    id: 'pan-stone',
    name: 'Chảo chống dính mẫu C',
    category: 'cookware',
    material: 'stone',
    price: 449_000,
    popular: 3,
  }),
  makeProduct({
    id: 'saucepan-ceramic',
    name: 'Quánh gốm mẫu E',
    category: 'cookware',
    material: 'ceramic',
    price: 389_000,
    popular: 5,
  }),
  makeProduct({
    id: 'bottle-400',
    name: 'Bình giữ nhiệt mẫu G',
    category: 'bottle',
    material: 'inox',
    price: 400_000,
    popular: 7,
  }),
];
