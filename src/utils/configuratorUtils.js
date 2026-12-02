// Конфигуратор мебели: параметры, цена, срок, кодирование ссылки.
export const CONFIG_TYPES = {
  sofa: { label: 'Диван', art: 'sofa', base: 38000, perCm: 120, min: 160, max: 300, step: 10, def: 220, days: 14 },
  dining: { label: 'Обеденный стол', art: 'dining', base: 22000, perCm: 110, min: 120, max: 240, step: 10, def: 160, days: 16 },
  wardrobe: { label: 'Шкаф', art: 'wardrobe', base: 30000, perCm: 150, min: 80, max: 240, step: 10, def: 120, days: 18 },
  bed: { label: 'Кровать', art: 'bed', base: 28000, perCm: 100, min: 140, max: 200, step: 20, def: 160, days: 14 },
};

export const MATERIALS = {
  sofa: [
    { id: 'rogozha', label: 'Рогожка', mult: 1 },
    { id: 'velour', label: 'Велюр', mult: 1.12 },
    { id: 'eco', label: 'Экокожа', mult: 1.2 },
  ],
  dining: [
    { id: 'oak', label: 'Массив дуба', mult: 1.25 },
    { id: 'ash', label: 'Массив ясеня', mult: 1.1 },
    { id: 'veneer', label: 'Шпон дуба', mult: 1 },
  ],
  wardrobe: [
    { id: 'ldsp', label: 'ЛДСП E1', mult: 1 },
    { id: 'mdf', label: 'МДФ в шпоне', mult: 1.18 },
    { id: 'solid', label: 'Массив', mult: 1.45 },
  ],
  bed: [
    { id: 'pine', label: 'Массив сосны', mult: 1 },
    { id: 'beech', label: 'Массив бука', mult: 1.15 },
    { id: 'oak', label: 'Массив дуба', mult: 1.3 },
  ],
};

export const COLORS = [
  { id: 'graphite', label: 'Графит', hex: '#4A4F55' },
  { id: 'sage', label: 'Шалфей', hex: '#8FA58B' },
  { id: 'sand', label: 'Песок', hex: '#D2BFA0' },
  { id: 'clay', label: 'Терракота', hex: '#B9674A' },
  { id: 'ocean', label: 'Океан', hex: '#3F6B82' },
  { id: 'oak', label: 'Дуб', hex: '#C79B66' },
  { id: 'walnut', label: 'Орех', hex: '#7A5230' },
  { id: 'cream', label: 'Сливки', hex: '#E8DFCC' },
];

export const OPTIONS = {
  sofa: [
    { id: 'cushions', label: 'Набор подушек', price: 3500 },
    { id: 'drawer', label: 'Ящик для белья', price: 5500 },
    { id: 'remove', label: 'Съёмные чехлы', price: 4800 },
  ],
  dining: [
    { id: 'extend', label: 'Раздвижная столешница', price: 9500 },
    { id: 'oil', label: 'Масло-воск повышенной стойкости', price: 3200 },
  ],
  wardrobe: [
    { id: 'mirror', label: 'Зеркальная дверь', price: 6900 },
    { id: 'light', label: 'LED-подсветка', price: 3900 },
    { id: 'closer', label: 'Доводчики', price: 2800 },
  ],
  bed: [
    { id: 'drawers', label: 'Ящики в основании', price: 7500 },
    { id: 'lift', label: 'Подъёмный механизм', price: 6500 },
    { id: 'head', label: 'Мягкое изголовье', price: 5200 },
  ],
};

export function defaultConfig(type = 'sofa') {
  const t = CONFIG_TYPES[type] || CONFIG_TYPES.sofa;
  const key = CONFIG_TYPES[type] ? type : 'sofa';
  return { type: key, width: t.def, material: MATERIALS[key][0].id, color: COLORS[type === 'sofa' ? 1 : 5].id, options: [] };
}

/** Приводит произвольный объект (например, из ссылки) к валидной конфигурации. */
export function sanitizeConfig(raw) {
  const type = CONFIG_TYPES[raw?.type] ? raw.type : 'sofa';
  const t = CONFIG_TYPES[type];
  const base = defaultConfig(type);
  const width = Math.min(t.max, Math.max(t.min, Math.round(Number(raw?.width) || base.width)));
  const material = MATERIALS[type].some((m) => m.id === raw?.material) ? raw.material : base.material;
  const color = COLORS.some((c) => c.id === raw?.color) ? raw.color : base.color;
  const allowed = new Set(OPTIONS[type].map((o) => o.id));
  const options = Array.isArray(raw?.options) ? [...new Set(raw.options.filter((o) => allowed.has(o)))] : [];
  return { type, width, material, color, options };
}

export function calcConfigPrice(cfg) {
  const c = sanitizeConfig(cfg);
  const t = CONFIG_TYPES[c.type];
  const mat = MATERIALS[c.type].find((m) => m.id === c.material);
  const core = (t.base + (c.width - t.min) * t.perCm) * mat.mult;
  const opts = OPTIONS[c.type].filter((o) => c.options.includes(o.id)).reduce((s, o) => s + o.price, 0);
  return Math.round((core + opts) / 100) * 100;
}

export function calcConfigDays(cfg) {
  const c = sanitizeConfig(cfg);
  return CONFIG_TYPES[c.type].days + c.options.length * 2;
}

export function describeConfig(cfg) {
  const c = sanitizeConfig(cfg);
  const mat = MATERIALS[c.type].find((m) => m.id === c.material).label;
  const col = COLORS.find((x) => x.id === c.color).label.toLowerCase();
  return `${CONFIG_TYPES[c.type].label} ${c.width} см, ${mat.toLowerCase()}, ${col}`;
}

export function encodeConfig(cfg) {
  const c = sanitizeConfig(cfg);
  const s = `${c.type}.${c.width}.${c.material}.${c.color}.${c.options.join('+')}`;
  return s;
}

export function decodeConfig(str) {
  if (!str || typeof str !== 'string') return null;
  const [type, width, material, color, opts = ''] = str.split('.');
  if (!CONFIG_TYPES[type]) return null;
  return sanitizeConfig({ type, width: Number(width), material, color, options: opts ? opts.split('+') : [] });
}
