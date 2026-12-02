// Корзина: суммы, промокоды, бесплатная доставка. Чистые функции.
export const FREE_SHIPPING_FROM = 50000;
export const SHIPPING_PRICE = 1990;

export const PROMOS = {
  DUB10: { type: 'percent', value: 10, label: '−10% на весь заказ' },
  WELCOME: { type: 'fixed', value: 1500, min: 15000, label: '−1 500 ₽ от 15 000 ₽' },
};

export function lineTotal(line) {
  return line.price * line.qty;
}

export function cartSubtotal(lines) {
  return lines.reduce((sum, l) => sum + lineTotal(l), 0);
}

export function cartCount(cart) {
  return cart.reduce((n, l) => n + l.qty, 0);
}

/** Склеивает позиции корзины ({key,id,qty,custom?}) с каталогом. Неизвестные товары отбрасывает. */
export function resolveLines(cart, products) {
  const byId = new Map(products.map((p) => [String(p.id), p]));
  const lines = [];
  for (const item of cart) {
    if (item.custom) {
      lines.push({ ...item, title: item.custom.title, price: item.custom.price, type: item.custom.type, color: item.custom.color, custom: item.custom });
      continue;
    }
    const p = byId.get(String(item.id));
    if (!p) continue;
    lines.push({ ...item, title: p.title, price: p.price, type: p.type, color: item.color || p.colors[0]?.hex, product: p });
  }
  return lines;
}

export function applyPromo(code, subtotal) {
  const key = String(code || '').trim().toUpperCase();
  if (!key) return { valid: false, discount: 0, code: '', message: 'Введите промокод' };
  const promo = PROMOS[key];
  if (!promo) return { valid: false, discount: 0, code: key, message: 'Такого промокода нет' };
  if (promo.min && subtotal < promo.min) {
    return { valid: false, discount: 0, code: key, message: `Промокод действует от ${promo.min.toLocaleString('ru-RU')} ₽` };
  }
  const raw = promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.value;
  return { valid: true, discount: Math.min(raw, subtotal), code: key, message: promo.label };
}

export function shippingCost(subtotalAfterDiscount) {
  if (subtotalAfterDiscount <= 0) return 0;
  return subtotalAfterDiscount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_PRICE;
}

export function freeShippingLeft(subtotalAfterDiscount) {
  return Math.max(0, FREE_SHIPPING_FROM - subtotalAfterDiscount);
}

export function cartTotals(lines, promoCode = '') {
  const subtotal = cartSubtotal(lines);
  const promo = applyPromo(promoCode, subtotal);
  const discount = promo.valid ? promo.discount : 0;
  const afterDiscount = subtotal - discount;
  const shipping = shippingCost(afterDiscount);
  return { subtotal, discount, shipping, total: afterDiscount + shipping, promo, left: freeShippingLeft(afterDiscount), progress: Math.min(100, Math.round((afterDiscount / FREE_SHIPPING_FROM) * 100)) };
}
