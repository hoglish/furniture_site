// Поиск, фильтрация, сортировка и пагинация каталога.
export const SORT_OPTIONS = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'title', label: 'По названию (А—Я)' },
  { value: 'rating', label: 'По рейтингу' },
];

export const ROOMS = [
  { value: 'living', label: 'Гостиная' },
  { value: 'bedroom', label: 'Спальня' },
  { value: 'dining', label: 'Столовая' },
  { value: 'office', label: 'Кабинет' },
];

export const STYLES = [
  { value: 'scandi', label: 'Скандинавский' },
  { value: 'loft', label: 'Лофт' },
  { value: 'classic', label: 'Классика' },
];

export function normalize(s) {
  return String(s ?? '').toLowerCase().replace(/ё/g, 'е').trim();
}

export function filterProducts(products, { query = '', category = 'all', inStockOnly = false, maxPrice = Infinity } = {}) {
  const q = normalize(query);
  return products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (inStockOnly && p.stock <= 0) return false;
    if (p.price > maxPrice) return false;
    if (!q) return true;
    return normalize(`${p.title} ${p.short} ${p.material}`).includes(q);
  });
}

export function sortProducts(products, sort = 'popular') {
  const list = [...products];
  switch (sort) {
    case 'price-asc': return list.sort((a, b) => a.price - b.price);
    case 'price-desc': return list.sort((a, b) => b.price - a.price);
    case 'title': return list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    case 'rating': return list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    default: return list.sort((a, b) => b.reviews - a.reviews);
  }
}

export function paginate(items, page = 1, perPage = 9) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (current - 1) * perPage;
  return { items: items.slice(start, start + perPage), page: current, totalPages, total: items.length };
}

export function discountPercent(p) {
  if (!p || !p.oldPrice || p.oldPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.oldPrice) * 100);
}

export function findCategory(categories, slug) {
  return categories.find((c) => c.slug === slug) || null;
}

export function maxProductPrice(products) {
  return products.reduce((m, p) => Math.max(m, p.price), 0);
}
