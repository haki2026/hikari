import { SITE } from '../config/site.config';

export interface Showroom {
  id: string;
  city: string;
  name: string;
  /** TODO: replace with the real street address. */
  address: string;
  hours: string;
  phone: string;
  phoneHref: string;
}

/**
 * The design only says "Showroom Hà Nội & TP. Hồ Chí Minh" with the national hotline, so
 * street addresses are intentionally left as placeholders instead of being invented.
 */
export const SHOWROOMS: readonly Showroom[] = [
  {
    id: 'ha-noi',
    city: 'Hà Nội',
    name: 'Showroom Kanso Hà Nội',
    address: 'Địa chỉ showroom đang được cập nhật. Vui lòng gọi tổng đài để biết chi tiết.',
    hours: SITE.hours,
    phone: SITE.hotline,
    phoneHref: SITE.hotlineHref,
  },
  {
    id: 'tp-hcm',
    city: 'TP. Hồ Chí Minh',
    name: 'Showroom Kanso TP. Hồ Chí Minh',
    address: 'Địa chỉ showroom đang được cập nhật. Vui lòng gọi tổng đài để biết chi tiết.',
    hours: SITE.hours,
    phone: SITE.hotline,
    phoneHref: SITE.hotlineHref,
  },
];
