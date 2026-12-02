// Калькулятор рассрочки и доставки (особенная функция №10).
export const PLANS = [
  { months: 6, rate: 0, label: '6 мес — 0%' },
  { months: 12, rate: 0, label: '12 мес — 0%' },
  { months: 24, rate: 0.149, label: '24 мес — 14,9% годовых' },
  { months: 36, rate: 0.169, label: '36 мес — 16,9% годовых' },
];

/** Аннуитетный платёж. При ставке 0 — равные части. */
export function monthlyPayment(price, months, annualRate = 0) {
  if (price <= 0 || months <= 0) return 0;
  if (!annualRate) return Math.ceil(price / months);
  const i = annualRate / 12;
  const k = (i * (1 + i) ** months) / ((1 + i) ** months - 1);
  return Math.ceil(price * k);
}

export function overpayment(price, months, annualRate = 0) {
  return Math.max(0, monthlyPayment(price, months, annualRate) * months - price);
}

export const ZONES = [
  { value: 'mkad', label: 'Москва (в пределах МКАД)', base: 1490, perKm: 0 },
  { value: 'region', label: 'Московская область', base: 1490, perKm: 45 },
];

export function calcDelivery({ zone = 'mkad', km = 0, floor = 1, elevator = true, assembly = false, price = 0 } = {}) {
  const z = ZONES.find((x) => x.value === zone) || ZONES[0];
  const distance = z.perKm ? Math.max(0, Math.round(km)) : 0;
  const delivery = z.base + distance * z.perKm;
  const f = Math.max(1, Math.round(floor));
  const lift = elevator || f <= 1 ? 0 : (f - 1) * 150;
  const assemble = assembly ? Math.max(1500, Math.round(price * 0.05)) : 0;
  return { delivery, lift, assemble, total: delivery + lift + assemble };
}
