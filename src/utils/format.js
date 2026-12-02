// Форматирование чисел, дат и склонений. Без зависимостей — удобно тестировать.
const nf = new Intl.NumberFormat('ru-RU');

export function formatPrice(value) {
  const n = Math.round(Number(value) || 0);
  return `${nf.format(n)} ₽`;
}

/** plural(5, ['товар','товара','товаров']) → 'товаров' */
export function plural(n, forms) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

export function formatCount(n, forms) {
  return `${n} ${plural(n, forms)}`;
}

export function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/** Осветлить (amt>0) или затемнить (amt<0) HEX-цвет. amt от -1 до 1. */
export function shade(hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const num = parseInt(m[1], 16);
  const ch = (v) => {
    const t = amt < 0 ? 0 : 255;
    const p = Math.abs(amt);
    return Math.round((t - v) * p + v);
  };
  const r = ch((num >> 16) & 255);
  const g = ch((num >> 8) & 255);
  const b = ch(num & 255);
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}
