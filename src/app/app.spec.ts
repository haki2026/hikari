import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { PRODUCTS } from './core/data/products.data';

describe('routing', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    harness = await RouterTestingHarness.create();
  });

  const cards = () => harness.routeNativeElement!.querySelectorAll('app-product-card').length;
  const text = () => harness.routeNativeElement!.textContent ?? '';

  it('lists every product on /san-pham', async () => {
    await harness.navigateByUrl('/san-pham');
    expect(cards()).toBe(PRODUCTS.length);
  });

  it('applies the filter from the query string', async () => {
    const bottles = PRODUCTS.filter((p) => p.category === 'bottle');
    await harness.navigateByUrl('/san-pham?danh-muc=binh-giu-nhiet');
    expect(cards()).toBe(bottles.length);
    for (const p of bottles) expect(text()).toContain(p.name);
  });

  it('shows the empty state when nothing matches', async () => {
    await harness.navigateByUrl('/san-pham?danh-muc=binh-giu-nhiet&chat-lieu=van-da');
    expect(cards()).toBe(0);
    expect(text()).toContain('Không tìm thấy sản phẩm phù hợp');
  });

  it('renders a product from the :id route param', async () => {
    await harness.navigateByUrl('/san-pham/binh-giu-nhiet-fuji-pace');
    expect(text()).toContain('Bình giữ nhiệt Fuji Pace');
    expect(text()).toContain('538.000₫');
  });

  it('no longer has a showroom page, nor any showroom wording', async () => {
    await harness.navigateByUrl('/showroom');
    expect(text()).toContain('Không tìm thấy trang');
    for (const url of ['/', '/san-pham', '/san-pham/binh-giu-nhiet-fuji-pace', '/bao-hanh']) {
      await harness.navigateByUrl(url);
      expect(text().toLowerCase(), url).not.toContain('showroom');
    }
    const shell = TestBed.createComponent(App);
    await shell.whenStable();
    expect(shell.nativeElement.textContent.toLowerCase()).not.toContain('showroom');
  });

  describe('product page conveniences', () => {
    const product = PRODUCTS.find((p) => p.id === 'binh-giu-nhiet-fuji-pace')!;
    const open = async () => {
      await harness.navigateByUrl(`/san-pham/${product.id}`);
      return harness.routeNativeElement!;
    };
    const press = (key: string) => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key }));
      harness.detectChanges();
    };

    it('opens the photo viewer from the main photo, steps through photos and closes on Escape', async () => {
      const el = await open();
      el.querySelector<HTMLButtonElement>('button[aria-label="Xem ảnh lớn"]')!.click();
      harness.detectChanges();
      expect(el.querySelector('[role="dialog"]')).not.toBeNull();
      expect(el.querySelector('[role="dialog"]')!.textContent).toContain(
        `1 / ${product.gallery!.length}`,
      );

      press('ArrowRight');
      expect(el.querySelector('[role="dialog"]')!.textContent).toContain(
        `2 / ${product.gallery!.length}`,
      );
      press('ArrowLeft');
      press('ArrowLeft');
      expect(el.querySelector('[role="dialog"]')!.textContent).toContain(
        `${product.gallery!.length} / ${product.gallery!.length}`,
      );

      press('Escape');
      expect(el.querySelector('[role="dialog"]')).toBeNull();
    });

    it('shows a few description photos first and the rest after "Xem thêm"', async () => {
      const el = await open();
      const photos = () => el.querySelectorAll('img[alt*="thông tin chi tiết"]').length;
      expect(photos()).toBe(3);
      el.querySelector<HTMLButtonElement>('button[aria-expanded]')!.click();
      harness.detectChanges();
      expect(photos()).toBe(product.detailImages!.length);
    });

    it('copies the product code and confirms it', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
      const el = await open();
      el.querySelector<HTMLButtonElement>('button[aria-label="Sao chép mã sản phẩm"]')!.click();
      await harness.fixture.whenStable();
      harness.detectChanges();
      expect(writeText).toHaveBeenCalledWith(product.sku);
      expect(el.textContent).toContain('Đã sao chép mã sản phẩm');
    });
  });

  it('handles an unknown product id', async () => {
    await harness.navigateByUrl('/san-pham/khong-ton-tai');
    expect(text()).toContain('Không tìm thấy sản phẩm');
  });

  it('shows the 404 page for unknown routes', async () => {
    await harness.navigateByUrl('/khong-co-trang-nay');
    expect(text()).toContain('Không tìm thấy trang');
  });
});
