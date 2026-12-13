/**
 * Single source of truth for brand + contact details.
 * The Stitch design is branded "Kanso Home"; change the values here to rebrand the whole site.
 */
export const SITE = {
  brand: 'Kanso Home',
  logoText: 'kanso',
  footerBrand: 'kanso home',
  tagline: 'Gia dụng chuẩn Nhật — Bình giữ nhiệt & Nồi chảo cao cấp',
  description:
    'Kanso Home giới thiệu bình giữ nhiệt Inox 304 và nồi chảo chống dính chuẩn Nhật. Bảo hành chính hãng 24 tháng, trưng bày tại Showroom Hà Nội & TP. Hồ Chí Minh.',
  hotline: '1800 8365',
  hotlineHref: 'tel:18008365',
  email: 'cskh@kansohome.vn',
  hours: '8:30 – 21:00 hàng ngày',
  warrantyMonths: 24,
  copyright: '© 2026 Kanso Home Việt Nam',
} as const;

export interface NavItem {
  /** Matches the key computed from the current URL by the header. */
  key: string;
  label: string;
  path: string;
  queryParams?: Record<string, string>;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { key: 'catalog:', label: 'Tất cả sản phẩm', path: '/san-pham' },
  {
    key: 'catalog:binh-giu-nhiet',
    label: 'Bình giữ nhiệt',
    path: '/san-pham',
    queryParams: { 'danh-muc': 'binh-giu-nhiet' },
  },
  {
    key: 'catalog:noi-chao',
    label: 'Nồi & Chảo',
    path: '/san-pham',
    queryParams: { 'danh-muc': 'noi-chao' },
  },
  { key: 'showroom', label: 'Hệ thống Showroom', path: '/showroom' },
  { key: 'warranty', label: 'Bảo hành', path: '/bao-hanh' },
];

export function titleOf(page: string): string {
  return `${page} — ${SITE.brand}`;
}
