import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { Icon } from '../../shared/ui/icon/icon';
import { IconName } from '../../shared/ui/icon/icons';
import { PartnerMarquee } from '../../shared/ui/partner-marquee/partner-marquee';
import { ProductMarquee } from '../../shared/ui/product-marquee/product-marquee';

interface FeaturedRow {
  title: string;
  slug: string;
  products: readonly Product[];
}

interface WorkflowStep {
  icon: IconName;
  title: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductMarquee, Icon, PartnerMarquee],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
})
export class Home {
  private readonly products = inject(ProductService);

  protected readonly site = SITE;

  /**
   * Featured products, one auto-sliding row of eight per category. The bottle row alternates Inochi and
   * LocknLock (hand-picked, since the Inochi bottles all rank ahead of the LocknLock ones); the
   * other rows are simply the eight best sellers of the category.
   */
  protected readonly featuredRows: readonly FeaturedRow[] = [
    {
      title: 'Bình & Cốc giữ nhiệt',
      slug: 'binh-giu-nhiet',
      products: [
        'binh-giu-nhiet-fuji-pace',
        'binh-giu-nhiet-locknlock-vacuum-coffee',
        'ly-giu-nhiet-hanabi-1200ml',
        'binh-giu-nhiet-metro-cafe-650ml',
        'binh-giu-nhiet-hanabi-750ml',
        'binh-giu-nhiet-daily-essential-870ml',
        'coc-giu-nhiet-hanabi-420ml',
        'binh-giu-nhiet-daily-macaron-480ml',
      ]
        .map((id) => this.products.getById(id))
        .filter((p): p is Product => !!p),
    },
    {
      title: 'Nồi & Chảo cao cấp',
      slug: 'noi-chao',
      products: this.products
        .bestSellers(Infinity)
        .filter((p) => p.category === 'cookware')
        .slice(0, 8),
    },
    {
      title: 'Điện gia dụng cao cấp',
      slug: 'dien-gia-dung',
      products: this.products
        .bestSellers(Infinity)
        .filter((p) => p.category === 'appliance')
        .slice(0, 8),
    },
  ];

  /** The six working steps, shown in order as numbered circles. */
  protected readonly workflow: readonly WorkflowStep[] = [
    { icon: 'filter-alt', title: 'Sàng lọc' },
    { icon: 'inbox', title: 'Tiếp nhận' },
    { icon: 'forum', title: 'Đàm phán' },
    { icon: 'edit', title: 'Ký kết' },
    { icon: 'local-shipping', title: 'Bàn giao' },
    { icon: 'headset', title: 'Chăm sóc' },
  ];
}
