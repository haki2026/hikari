import { CategoryId, MaterialId } from './product.model';

export type PriceRangeId = 'all' | 'under-400' | '400-700' | 'over-700';
export type SortId = 'popular' | 'price-asc' | 'price-desc';

/** `slug` is the value used in the URL query string ('' = default, omitted from the URL). */
export interface FilterOption<T extends string> {
  id: T;
  slug: string;
  label: string;
  /** Compact label for mobile chips. */
  short: string;
}

export const CATEGORY_OPTIONS: readonly FilterOption<CategoryId | 'all'>[] = [
  { id: 'all', slug: '', label: 'Tất cả sản phẩm', short: 'Tất cả' },
  { id: 'bottle', slug: 'binh-giu-nhiet', label: 'Bình & Cốc giữ nhiệt', short: 'Bình giữ nhiệt' },
  { id: 'cookware', slug: 'noi-chao', label: 'Nồi & Chảo cao cấp', short: 'Nồi & Chảo' },
  {
    id: 'appliance',
    slug: 'dien-gia-dung',
    label: 'Điện gia dụng cao cấp',
    short: 'Điện gia dụng',
  },
];

export const PRICE_OPTIONS: readonly FilterOption<PriceRangeId>[] = [
  { id: 'all', slug: '', label: 'Tất cả mức giá', short: 'Tất cả' },
  { id: 'under-400', slug: 'duoi-400', label: 'Dưới 400.000₫', short: 'Dưới 400K' },
  { id: '400-700', slug: '400-700', label: '400.000₫ - 700.000₫', short: '400K - 700K' },
  { id: 'over-700', slug: 'tren-700', label: 'Trên 700.000₫', short: 'Trên 700K' },
];

export const MATERIAL_OPTIONS: readonly FilterOption<MaterialId | 'all'>[] = [
  { id: 'all', slug: '', label: 'Tất cả chất liệu', short: 'Tất cả' },
  { id: 'inox', slug: 'inox-304', label: 'Inox 304', short: 'Inox 304' },
  { id: 'stone', slug: 'van-da', label: 'Vân đá chống dính', short: 'Vân đá' },
  { id: 'ceramic', slug: 'ceramic', label: 'Gốm sứ Ceramic', short: 'Ceramic' },
  { id: 'nonstick', slug: 'nhom-chong-dinh', label: 'Nhôm chống dính', short: 'Nhôm chống dính' },
  { id: 'electric', slug: 'thiet-bi-dien', label: 'Thiết bị điện', short: 'Thiết bị điện' },
];

export const SORT_OPTIONS: readonly FilterOption<SortId>[] = [
  { id: 'popular', slug: '', label: 'Bán chạy nhất', short: 'Bán chạy nhất' },
  { id: 'price-asc', slug: 'gia-tang', label: 'Giá: Tăng dần', short: 'Giá tăng dần' },
  { id: 'price-desc', slug: 'gia-giam', label: 'Giá: Giảm dần', short: 'Giá giảm dần' },
];

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  bottle: 'Bình & Cốc giữ nhiệt',
  cookware: 'Nồi & Chảo cao cấp',
  appliance: 'Điện gia dụng cao cấp',
};
