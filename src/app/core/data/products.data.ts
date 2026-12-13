import { Product } from '../models/product.model';

/**
 * Catalogue. Every product is read from its page on inochi.vn (see the "Nguồn" comment above each
 * entry) and its photos are stored under `public/images/products/<id>/`. Do not add invented
 * products, ratings or reviews here.
 */
const img = (file: string) => `images/products/${file}.svg`;
const photo = (file: string) => `images/products/${file}`;

const WARRANTY_ROW = { label: 'Bảo hành', value: '24 tháng chính hãng' };

export const PRODUCTS: readonly Product[] = [
  // Nguồn: https://inochi.vn/products/binh-giu-nhiet-fuji-pace (lấy ngày 2026-12-13)
  {
    id: 'binh-giu-nhiet-fuji-pace',
    sku: 'HNK.BFPA.0540NSS',
    name: 'Bình giữ nhiệt Fuji Pace',
    line: 'Dòng Fuji • Inox 316',
    spec: 'Inox 316 • 540ml • Giữ nhiệt 6 giờ+',
    badge: 'Inox 316',
    category: 'bottle',
    material: 'inox',
    price: 538000,
    rating: 0,
    reviewCount: 0,
    popular: 1,
    colors: [
      { name: 'Nâu sữa (Cream Brown)', image: photo('binh-giu-nhiet-fuji-pace/gallery-01.png') },
      { name: 'Hồng cát (Sanddrift)', image: photo('binh-giu-nhiet-fuji-pace/gallery-08.png') },
    ],
    sizes: [{ label: '540ml', price: 538000 }],
    gallery: [
      photo('binh-giu-nhiet-fuji-pace/gallery-01.png'),
      photo('binh-giu-nhiet-fuji-pace/gallery-02.png'),
      photo('binh-giu-nhiet-fuji-pace/gallery-03.png'),
      photo('binh-giu-nhiet-fuji-pace/gallery-04.png'),
      photo('binh-giu-nhiet-fuji-pace/gallery-05.png'),
      photo('binh-giu-nhiet-fuji-pace/gallery-06.png'),
      photo('binh-giu-nhiet-fuji-pace/gallery-07.png'),
      photo('binh-giu-nhiet-fuji-pace/gallery-08.png'),
    ],
    detailImages: [
      photo('binh-giu-nhiet-fuji-pace/detail-01.jpg'),
      photo('binh-giu-nhiet-fuji-pace/detail-02.jpg'),
      photo('binh-giu-nhiet-fuji-pace/detail-03.jpg'),
      photo('binh-giu-nhiet-fuji-pace/detail-04.jpg'),
      photo('binh-giu-nhiet-fuji-pace/detail-05.jpg'),
      photo('binh-giu-nhiet-fuji-pace/detail-06.jpg'),
      photo('binh-giu-nhiet-fuji-pace/detail-07.jpg'),
      photo('binh-giu-nhiet-fuji-pace/detail-08.jpg'),
    ],
    headline: 'Bình 540ml giữ nhiệt 6 giờ, có quai cầm tiện mang theo',
    description:
      'Bình giữ nhiệt Fuji Pace dung tích 540ml, thân bình cách nhiệt chân không 5 lớp với lõi Inox 316 và vỏ Inox 304. Nắp bật liền khối kín khí, miệng bình rộng dễ thêm đá và vệ sinh, kèm quai cầm nhỏ gọn để mang theo. Bình có hai màu Nâu sữa và Hồng cát.',
    highlights: [
      'Cấu tạo 5 lớp: lõi Inox 316 chống gỉ sét và ăn mòn, lớp mạ đồng tăng cường giữ nhiệt, lớp chân không ngăn truyền nhiệt, vỏ Inox 304 bảo vệ cấu trúc bình, lớp sơn tĩnh điện chống trầy xước.',
      'Giữ nhiệt tối thiểu 6 giờ: giữ lạnh dưới 8°C, giữ nóng trên 45°C.',
      'Nắp bật liền khối: đóng mở mượt mà, kín khí, chống rò rỉ.',
      'Miệng bình rộng: dễ dàng thêm đá, vệ sinh nhanh chóng sau mỗi lần dùng.',
      'Quai cầm nhỏ gọn, thanh lịch, tiện mang theo.',
      'Inox cao cấp từ POSCO (Hàn Quốc), đảm bảo độ bền và an toàn khi sử dụng.',
      'Hai màu để chọn: Nâu sữa (Cream Brown) và Hồng cát (Sanddrift).',
    ],
    keySpecs: [
      { label: 'Dung tích', value: '540ml' },
      { label: 'Chất liệu', value: 'Inox 316 • Inox 304' },
      { label: 'Giữ nhiệt', value: 'Tối thiểu 6 giờ' },
      { label: 'Trọng lượng', value: '300g' },
    ],
    specs: [
      { label: 'Dòng sản phẩm', value: 'Fuji Pace' },
      { label: 'Loại sản phẩm', value: 'Bình giữ nhiệt' },
      { label: 'Dung tích', value: '540ml' },
      { label: 'Kích thước', value: '83 x 80 x 194 mm' },
      { label: 'Trọng lượng', value: '300g' },
      { label: 'Chất liệu', value: 'Inox 316, Nhựa PP, Silicone' },
      {
        label: 'Cấu tạo',
        value: '5 lớp: lõi Inox 316, mạ đồng, chân không, vỏ Inox 304, sơn tĩnh điện',
      },
      { label: 'Nguồn inox', value: 'POSCO (Hàn Quốc)' },
      { label: 'Giữ lạnh', value: 'Dưới 8°C' },
      { label: 'Giữ nóng', value: 'Trên 45°C' },
      { label: 'Thời gian giữ nhiệt', value: 'Tối thiểu 6 giờ' },
      { label: 'Màu sắc', value: 'Nâu sữa (Cream Brown), Hồng cát (Sanddrift)' },
      WARRANTY_ROW,
    ],
    reviews: [],
  },
];
