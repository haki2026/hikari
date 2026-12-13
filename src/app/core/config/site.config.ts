/**
 * Single source of truth for brand + company + contact details.
 * The Stitch design is branded "Kanso Home"; change the values here to rebrand the whole site.
 */

/** Legal entity operating the site. Shown in the footer. */
export const COMPANY = {
  name: 'CÔNG TY TNHH ĐỨC CHÍNH VIỆT NAM',
  taxCode: '0111517604',
  address: 'Thôn Viên Nội, Xã Phúc Thịnh, Thành phố Hà Nội, Việt Nam',
  phone: '0963825226',
  phoneHref: 'tel:0963825226',
  /** Not provided yet; the footer hides the email line while this is empty. */
  email: '',
  /** Registration authority + date. */
  managedBy: 'Do Sở Tài chính thành phố Hà Nội cấp ngày 1 tháng 12 năm 2026',
} as const;

export const SITE = {
  brand: 'Kanso Home',
  logoText: 'kanso',
  footerBrand: 'kanso home',
  tagline: 'Gia dụng chuẩn Nhật — Bình giữ nhiệt & Nồi chảo cao cấp',
  description:
    'Kanso Home giới thiệu bình giữ nhiệt Inox 304 và nồi chảo chống dính chuẩn Nhật. Bảo hành chính hãng 24 tháng, trưng bày tại Showroom Hà Nội & TP. Hồ Chí Minh.',
  hotline: COMPANY.phone,
  hotlineHref: COMPANY.phoneHref,
  email: COMPANY.email,
  hours: '8:30 – 21:00 hàng ngày',
  warrantyMonths: 24,
  copyright: `© 2026 ${COMPANY.name}`,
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
