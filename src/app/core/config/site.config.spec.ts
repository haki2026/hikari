import { CATEGORY_MENU, NAV_ITEMS, visibleNavItems } from './site.config';

const keys = (inUse: Parameters<typeof visibleNavItems>[1]) =>
  visibleNavItems(NAV_ITEMS, inUse).map((i) => i.key);

describe('visibleNavItems', () => {
  it('hides category links while there is at most one category with products', () => {
    expect(keys([])).toEqual(['catalog:', 'warranty']);
    expect(keys(['bottle'])).toEqual(['catalog:', 'warranty']);
  });

  it('shows the category links once there are two categories to choose from', () => {
    expect(keys(['bottle', 'cookware'])).toEqual([
      'catalog:',
      'catalog:binh-giu-nhiet',
      'catalog:noi-chao',
      'warranty',
    ]);
  });

  it('lists all three categories in the dropdown menu', () => {
    expect(CATEGORY_MENU.map((i) => i.label)).toEqual([
      'Bình & Cốc giữ nhiệt',
      'Nồi & Chảo cao cấp',
      'Điện gia dụng cao cấp',
    ]);
  });

  it('has no showroom entry', () => {
    expect(NAV_ITEMS.map((i) => i.path)).not.toContain('/showroom');
  });
});
