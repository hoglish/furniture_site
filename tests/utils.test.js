import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatPrice, plural, shade } from '../src/utils/format.js';
import { filterProducts, sortProducts, paginate, discountPercent } from '../src/utils/productUtils.js';
import { applyPromo, cartTotals, resolveLines, shippingCost } from '../src/utils/cartUtils.js';
import { monthlyPayment, calcDelivery, overpayment } from '../src/utils/installment.js';
import { calcConfigPrice, sanitizeConfig, encodeConfig, decodeConfig, defaultConfig } from '../src/utils/configuratorUtils.js';
import { findCollisions, clampToRoom, rectsOverlap, findFreeSpot, snap } from '../src/utils/plannerUtils.js';
import { validateOrder, maskPhone, validateEmail, validatePhone, validateDate } from '../src/utils/formValidation.js';
import { recommend } from '../src/utils/recommend.js';
import { reply } from '../src/utils/chatBot.js';

const data = JSON.parse(readFileSync(new URL('../public/products.json', import.meta.url), 'utf8'));
const products = data.products;

test('products.json: уникальные id, обязательные поля', () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products) {
    for (const k of ['id', 'title', 'category', 'type', 'price', 'rating', 'stock', 'dims', 'colors']) assert.ok(k in p, `${p.id}: ${k}`);
    assert.ok(data.categories.some((c) => c.slug === p.category), `категория ${p.category}`);
    assert.ok(p.price > 0 && p.rating >= 0 && p.rating <= 5);
  }
});

test('format: цена и склонения', () => {
  assert.equal(formatPrice(64900).replace(/\s/g, ' '), '64 900 ₽');
  assert.equal(plural(1, ['товар', 'товара', 'товаров']), 'товар');
  assert.equal(plural(3, ['товар', 'товара', 'товаров']), 'товара');
  assert.equal(plural(11, ['товар', 'товара', 'товаров']), 'товаров');
  assert.equal(plural(21, ['товар', 'товара', 'товаров']), 'товар');
  assert.equal(shade('#000000', 1), '#ffffff');
  assert.equal(shade('#ffffff', -1), '#000000');
});

test('каталог: поиск (с ё/е), категория, наличие, сортировка', () => {
  assert.ok(filterProducts(products, { query: 'диван' }).length >= 2);
  assert.equal(filterProducts(products, { query: 'ДИВАН-КРОВАТЬ' }).length, 1);
  assert.ok(filterProducts(products, { category: 'tables' }).every((p) => p.category === 'tables'));
  assert.equal(filterProducts(products, { query: 'нет такого' }).length, 0);
  assert.ok(filterProducts(products, { maxPrice: 10000 }).every((p) => p.price <= 10000));
  const asc = sortProducts(products, 'price-asc').map((p) => p.price);
  assert.deepEqual(asc, [...asc].sort((a, b) => a - b));
  const desc = sortProducts(products, 'price-desc').map((p) => p.price);
  assert.deepEqual(desc, [...desc].sort((a, b) => b - a));
  const t = sortProducts(products, 'title').map((p) => p.title);
  assert.deepEqual(t, [...t].sort((a, b) => a.localeCompare(b, 'ru')));
});

test('пагинация', () => {
  const r = paginate(products, 2, 9);
  assert.equal(r.items.length, 7);
  assert.equal(r.totalPages, 2);
  assert.equal(paginate(products, 99, 9).page, 2);
  assert.equal(paginate([], 1, 9).totalPages, 1);
  assert.equal(paginate(products, 'abc', 9).page, 1);
});

test('скидка в процентах', () => {
  assert.equal(discountPercent({ price: 64900, oldPrice: 74900 }), 13);
  assert.equal(discountPercent({ price: 100, oldPrice: null }), 0);
});

test('корзина: промокоды, доставка, итоги', () => {
  assert.equal(applyPromo('dub10', 10000).discount, 1000);
  assert.equal(applyPromo('WELCOME', 10000).valid, false);
  assert.equal(applyPromo('WELCOME', 20000).discount, 1500);
  assert.equal(applyPromo('???', 5000).valid, false);
  assert.equal(applyPromo('', 5000).valid, false);
  assert.equal(shippingCost(0), 0);
  assert.equal(shippingCost(49999), 1990);
  assert.equal(shippingCost(50000), 0);
  const lines = resolveLines([{ key: 'a', id: 4, qty: 4 }, { key: 'b', id: 999, qty: 1 }], products);
  assert.equal(lines.length, 1, 'несуществующий товар отбрасывается');
  const t = cartTotals(lines, 'DUB10');
  assert.equal(t.subtotal, 27600);
  assert.equal(t.discount, 2760);
  assert.equal(t.shipping, 1990);
  assert.equal(t.total, 27600 - 2760 + 1990);
});

test('рассрочка и доставка', () => {
  assert.equal(monthlyPayment(12000, 12, 0), 1000);
  assert.equal(monthlyPayment(0, 12, 0), 0);
  const m = monthlyPayment(60000, 24, 0.149);
  assert.ok(m > 2500 && m < 3200, `платёж ${m}`);
  assert.ok(overpayment(60000, 24, 0.149) > 0);
  assert.equal(overpayment(60000, 12, 0), 0);
  assert.equal(calcDelivery({ zone: 'mkad' }).total, 1490);
  assert.equal(calcDelivery({ zone: 'region', km: 10 }).delivery, 1490 + 450);
  assert.equal(calcDelivery({ floor: 5, elevator: false }).lift, 600);
  assert.equal(calcDelivery({ floor: 5, elevator: true }).lift, 0);
  assert.equal(calcDelivery({ assembly: true, price: 10000 }).assemble, 1500);
  assert.equal(calcDelivery({ assembly: true, price: 100000 }).assemble, 5000);
});

test('конфигуратор: цена, санитизация, ссылка', () => {
  const base = defaultConfig('sofa');
  const p1 = calcConfigPrice(base);
  assert.ok(p1 > 0);
  assert.ok(calcConfigPrice({ ...base, width: 260 }) > p1);
  assert.ok(calcConfigPrice({ ...base, options: ['cushions'] }) > p1);
  assert.ok(calcConfigPrice({ ...base, material: 'eco' }) > p1);
  const bad = sanitizeConfig({ type: 'zzz', width: 99999, material: 'x', color: 'y', options: ['hack', 'drawer', 'drawer'] });
  assert.equal(bad.type, 'sofa');
  assert.equal(bad.width, 300);
  assert.deepEqual(bad.options, ['drawer']);
  const cfg = { type: 'wardrobe', width: 140, material: 'mdf', color: 'oak', options: ['mirror', 'closer'] };
  assert.deepEqual(decodeConfig(encodeConfig(cfg)), cfg);
  assert.equal(decodeConfig('garbage'), null);
  assert.equal(decodeConfig(null), null);
});

test('планировщик: пересечения, границы, свободное место', () => {
  const a = { uid: 'a', x: 0, y: 0, w: 100, d: 50, rot: 0 };
  const b = { uid: 'b', x: 90, y: 20, w: 100, d: 50, rot: 0 };
  const c = { uid: 'c', x: 300, y: 300, w: 50, d: 50, rot: 0 };
  assert.deepEqual([...findCollisions([a, b, c])].sort(), ['a', 'b']);
  assert.equal(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }), false, 'касание — не пересечение');
  const room = { w: 400, d: 300 };
  assert.deepEqual(clampToRoom({ ...a, x: -50, y: 999 }, room), { ...a, x: 0, y: 250 });
  assert.equal(clampToRoom({ ...a, x: 390, rot: 90 }, room).x, 350, 'поворот меняет габариты');
  const spot = findFreeSpot({ ...c, x: 0, y: 0 }, [a], room);
  assert.ok(!rectsOverlap({ ...spot, w: 50, h: 50 }, { x: 0, y: 0, w: 100, h: 50 }));
  assert.equal(snap(52), 50);
});

test('валидация формы заявки', () => {
  const ok = { name: 'Анна', email: 'a@mail.ru', phone: '+7 (900) 123-45-67', topic: 'product', date: '', comment: '', agreement: true };
  assert.deepEqual(validateOrder(ok), {});
  const empty = validateOrder({ name: '', email: '', phone: '', topic: '', agreement: false });
  assert.deepEqual(Object.keys(empty).sort(), ['agreement', 'email', 'name', 'phone', 'topic']);
  assert.ok(validateEmail('bad@'));
  assert.ok(validateEmail('a@b'));
  assert.equal(validateEmail('a@b.ru'), '');
  assert.ok(validatePhone('89001234567'));
  assert.equal(validatePhone('+7 (900) 123-45-67'), '');
  assert.ok(validateOrder({ ...ok, name: 'А1' }).name);
  assert.ok(validateDate('2020-01-01', new Date('2026-12-01')));
  assert.equal(validateDate('2026-12-01', new Date('2026-12-01T15:00:00')), '');
});

test('маска телефона', () => {
  assert.equal(maskPhone('89001234567'), '+7 (900) 123-45-67');
  assert.equal(maskPhone('9001234567'), '+7 (900) 123-45-67');
  assert.equal(maskPhone('+7 9'), '+7 (9');
  assert.equal(maskPhone(''), '+7');
  assert.equal(maskPhone('8900123456799999'), '+7 (900) 123-45-67');
});

test('подбор за минуту и чат-помощник', () => {
  const r = recommend(products, { room: 'bedroom', style: 'scandi', budget: 15000 });
  assert.equal(r.length, 3);
  assert.ok(r.every((p) => p.stock > 0));
  assert.ok(r[0].rooms.includes('bedroom'));
  assert.match(reply('Какая доставка?', products).text, /Доставка/);
  assert.ok(reply('хочу диван', products).links.length > 0);
  assert.ok(reply('абракадабра', products).links.length > 0);
  assert.ok(reply('', products).text);
});
