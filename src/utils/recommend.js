// «Подбор за минуту»: простая балльная модель.
import { normalize } from './productUtils.js';

export const QUIZ = [
  { id: 'room', title: 'Для какой комнаты ищете мебель?', options: [
    { value: 'living', label: 'Гостиная' }, { value: 'bedroom', label: 'Спальня' },
    { value: 'dining', label: 'Столовая' }, { value: 'office', label: 'Кабинет' }] },
  { id: 'style', title: 'Какой стиль вам ближе?', options: [
    { value: 'scandi', label: 'Скандинавский' }, { value: 'loft', label: 'Лофт' }, { value: 'classic', label: 'Классика' }] },
  { id: 'budget', title: 'Какой бюджет на одну вещь?', options: [
    { value: 15000, label: 'До 15 000 ₽' }, { value: 40000, label: 'До 40 000 ₽' }, { value: 1e9, label: 'Без ограничений' }] },
];

export function scoreProduct(p, a) {
  let s = 0;
  if (a.room && p.rooms.includes(a.room)) s += 3;
  if (a.style && p.styles.includes(a.style)) s += 2;
  if (a.budget) s += p.price <= a.budget ? 2 : -3;
  s += p.rating / 5; // тай-брейк по рейтингу
  return s;
}

export function recommend(products, answers, limit = 3) {
  return products
    .filter((p) => p.stock > 0)
    .map((p) => ({ p, s: scoreProduct(p, answers) }))
    .sort((x, y) => y.s - x.s)
    .slice(0, limit)
    .map((x) => x.p);
}

export function matchesQuery(p, q) {
  return normalize(`${p.title} ${p.material}`).includes(normalize(q));
}
