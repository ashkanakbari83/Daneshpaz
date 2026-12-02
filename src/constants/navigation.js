import { Home, Search, Heart, ShoppingBasket, LifeBuoy } from 'lucide-react';

/** Primary public navigation, shared by the header, bottom bar and menu sheet. */
export const PRIMARY_NAV = [
  { to: '/', label: 'خانه', icon: Home, end: true },
  { to: '/search', label: 'جست‌وجو', longLabel: 'جست‌وجوی غذا', icon: Search },
  { to: '/favorites', label: 'علاقه‌مندی‌ها', icon: Heart },
  { to: '/shopping', label: 'لیست خرید', icon: ShoppingBasket },
  { to: '/help', label: 'راهنما', longLabel: 'راهنمای آشپزی', icon: LifeBuoy },
];
