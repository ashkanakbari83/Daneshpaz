import { Home, Search, Heart, ShoppingBasket, LifeBuoy, CalendarDays } from 'lucide-react';

/** Primary public navigation, shared by the header, bottom bar and menu sheet. `bottom: false` keeps an item out of the phone's bottom bar (five slots fit). */
export const PRIMARY_NAV = [
  { to: '/', label: 'خانه', icon: Home, end: true },
  { to: '/search', label: 'جست‌وجو', longLabel: 'جست‌وجوی غذا', icon: Search },
  { to: '/planner', label: 'برنامه‌ی هفته', icon: CalendarDays },
  { to: '/favorites', label: 'علاقه‌مندی‌ها', icon: Heart },
  { to: '/shopping', label: 'لیست خرید', icon: ShoppingBasket },
  { to: '/help', label: 'راهنما', longLabel: 'راهنمای آشپزی', icon: LifeBuoy, bottom: false },
];
