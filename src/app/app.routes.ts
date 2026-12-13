import { Routes } from '@angular/router';
import { SITE, titleOf } from './core/config/site.config';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: `${SITE.brand} — Gia dụng chuẩn Nhật`,
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'san-pham',
    title: titleOf('Tất cả sản phẩm'),
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    // The page sets its own <title> from the product name.
    path: 'san-pham/:id',
    loadComponent: () =>
      import('./features/product-detail/product-detail').then((m) => m.ProductDetail),
  },
  {
    path: 'showroom',
    title: titleOf('Hệ thống Showroom'),
    loadComponent: () => import('./features/showroom/showroom').then((m) => m.Showroom),
  },
  {
    path: 'bao-hanh',
    title: titleOf('Chính sách bảo hành'),
    loadComponent: () => import('./features/warranty/warranty').then((m) => m.Warranty),
  },
  {
    path: '**',
    title: titleOf('Không tìm thấy trang'),
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
