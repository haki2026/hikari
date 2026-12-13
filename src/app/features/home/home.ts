import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { CategoryId } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { Icon } from '../../shared/ui/icon/icon';
import { IconName } from '../../shared/ui/icon/icons';
import { PartnerMarquee } from '../../shared/ui/partner-marquee/partner-marquee';
import { ProductCard } from '../../shared/ui/product-card/product-card';

interface WorkflowStep {
  icon: IconName;
  title: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard, Icon, PartnerMarquee],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
})
export class Home {
  private readonly products = inject(ProductService);

  protected readonly site = SITE;
  protected readonly featured = this.products.bestSellers(4);

  /**
   * Category tiles. A category with no products is left out, and each tile shows the photo of its
   * first product. The section itself only appears when there are two or more categories to pick.
   */
  protected readonly categories = (
    [
      {
        id: 'bottle',
        slug: 'binh-giu-nhiet',
        title: 'Bình & Cốc giữ nhiệt',
        text: 'Cách nhiệt chân không, gọn nhẹ mang theo.',
      },
      {
        id: 'cookware',
        slug: 'noi-chao',
        title: 'Nồi & Chảo cao cấp',
        text: 'Chống dính, dùng được nhiều loại bếp.',
      },
      {
        id: 'appliance',
        slug: 'dien-gia-dung',
        title: 'Điện gia dụng cao cấp',
        text: 'Tiện nghi cho căn bếp và gia đình.',
      },
    ] satisfies readonly { id: CategoryId; slug: string; title: string; text: string }[]
  )
    .map((c) => ({
      ...c,
      image:
        this.products.bestSellers(Infinity).find((p) => p.category === c.id)?.colors[0].image ?? '',
      count: this.products.countByCategory(c.id),
    }))
    .filter((c) => c.count > 0);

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
