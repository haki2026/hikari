import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { ProductService } from '../../core/services/product.service';
import { Icon } from '../../shared/ui/icon/icon';
import { IconName } from '../../shared/ui/icon/icons';
import { ProductCard } from '../../shared/ui/product-card/product-card';

interface Feature {
  icon: IconName;
  title: string;
  text: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
})
export class Home {
  private readonly products = inject(ProductService);

  protected readonly site = SITE;
  protected readonly bestSellers = this.products.bestSellers(4);

  protected readonly categories = [
    {
      slug: 'binh-giu-nhiet',
      title: 'Bình & Ly giữ nhiệt',
      text: 'Inox 304, cách nhiệt chân không, giữ lạnh đến 24h.',
      image: 'images/products/hanabi-750-navy.svg',
      count: this.products.countByCategory('bottle'),
    },
    {
      slug: 'noi-chao',
      title: 'Nồi & Chảo',
      text: 'Chống dính vân đá, Inox 3 đáy, dùng được nhiều loại bếp.',
      image: 'images/products/omi-pot-24.svg',
      count: this.products.countByCategory('cookware'),
    },
  ];

  protected readonly features: readonly Feature[] = [
    {
      icon: 'verified-user',
      title: 'Inox 304 chuẩn Nhật',
      text: 'Thép không gỉ đạt chuẩn an toàn thực phẩm, không lưu mùi đồ uống.',
    },
    {
      icon: 'thermostat',
      title: 'Giữ nhiệt chân không',
      text: 'Cấu trúc 2 lớp giúp đồ uống giữ lạnh đến 24 giờ và giữ nóng đến 12 giờ (dòng Hanabi).',
    },
    {
      icon: 'skillet',
      title: 'Chống dính vân đá',
      text: 'Lớp phủ bền bỉ, đáy từ nguyên khối cho nhiều loại bếp, dễ vệ sinh.',
    },
    {
      icon: 'workspace-premium',
      title: `Bảo hành ${SITE.warrantyMonths} tháng`,
      text: 'Bảo hành chính hãng, trải nghiệm trực tiếp tại Showroom Hà Nội & TP. Hồ Chí Minh.',
    },
  ];
}
