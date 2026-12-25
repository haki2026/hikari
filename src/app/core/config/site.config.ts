import { CategoryId } from '../models/product.model';

/**
 * Single source of truth for brand + company + contact details.
 * The site is branded "haki" (the Stitch design was "Kanso Home"); change the values here to rebrand the whole site.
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
  /** Registration authority + date, shown right after the tax code. */
  managedBy: 'do Sở Tài chính Thành phố Hà Nội cấp ngày 01 tháng 12 năm 2026',
} as const;

export const SITE = {
  brand: 'haki',
  logoText: 'haki',
  footerBrand: 'haki',
  description:
    'haki giới thiệu bình giữ nhiệt, nồi chảo và thiết bị điện gia dụng. Xem thông số chi tiết, bảo hành chính hãng 24 tháng, tư vấn qua hotline.',
  hotline: COMPANY.phone,
  hotlineHref: COMPANY.phoneHref,
  email: COMPANY.email,
  hours: '8:30 – 21:00 hàng ngày',
  /** Social / chat links shown in the footer. Zalo opens a chat with the hotline number. */
  facebookUrl: 'https://www.facebook.com/profile.php?id=61597461486275',
  zaloUrl: `https://zalo.me/${COMPANY.phone}`,
  warrantyMonths: 24,
  copyright: `© 2026 ${COMPANY.name}`,
} as const;

/** Opening hours as data (same as `SITE.hours`); drives the automatic "Đang mở cửa" status. */
export const OPENING_HOURS = {
  open: '08:30',
  close: '21:00',
  timeZone: 'Asia/Ho_Chi_Minh',
} as const;

export interface NavItem {
  /** Matches the key computed from the current URL by the header. */
  key: string;
  label: string;
  path: string;
  queryParams?: Record<string, string>;
  /** A category link is hidden automatically while that category has no products. */
  category?: CategoryId;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { key: 'catalog:', label: 'Tất cả sản phẩm', path: '/san-pham' },
  {
    key: 'catalog:binh-giu-nhiet',
    label: 'Bình & Cốc giữ nhiệt',
    path: '/san-pham',
    queryParams: { 'danh-muc': 'binh-giu-nhiet' },
    category: 'bottle',
  },
  {
    key: 'catalog:noi-chao',
    label: 'Nồi & Chảo cao cấp',
    path: '/san-pham',
    queryParams: { 'danh-muc': 'noi-chao' },
    category: 'cookware',
  },
  {
    key: 'catalog:dien-gia-dung',
    label: 'Điện gia dụng cao cấp',
    path: '/san-pham',
    queryParams: { 'danh-muc': 'dien-gia-dung' },
    category: 'appliance',
  },
  { key: 'warranty', label: 'Bảo hành', path: '/bao-hanh' },
];

/**
 * Category links only make sense when there is something to choose between: they are hidden while
 * fewer than two categories have products ("Tất cả sản phẩm" then already shows everything).
 */
export function visibleNavItems(
  items: readonly NavItem[],
  categoriesInUse: readonly CategoryId[],
): NavItem[] {
  return items.filter(
    (i) => !i.category || (categoriesInUse.length > 1 && categoriesInUse.includes(i.category)),
  );
}

/** The "Danh mục" dropdown: every category is listed, even before it has products. */
export const CATEGORY_MENU: readonly NavItem[] = NAV_ITEMS.filter((i) => i.category);

export function titleOf(page: string): string {
  return `${page} — ${SITE.brand}`;
}
