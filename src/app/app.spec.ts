import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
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
    await harness.navigateByUrl('/san-pham?danh-muc=noi-chao&gia=duoi-400');
    expect(cards()).toBe(1);
    expect(text()).toContain('Quánh chống dính gốm Kuro 18cm');
  });

  it('shows the empty state when nothing matches', async () => {
    await harness.navigateByUrl('/san-pham?danh-muc=binh-giu-nhiet&chat-lieu=van-da');
    expect(cards()).toBe(0);
    expect(text()).toContain('Không tìm thấy sản phẩm phù hợp');
  });

  it('renders a product from the :id route param', async () => {
    await harness.navigateByUrl('/san-pham/hanabi-750');
    expect(text()).toContain('Bình giữ nhiệt Kanso Hanabi 750ml');
    expect(text()).toContain('524.000₫');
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
