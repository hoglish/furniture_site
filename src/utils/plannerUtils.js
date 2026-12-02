// Планировщик комнаты: геометрия, привязка к сетке, коллизии.
export const GRID = 5; // см

export function snap(v, step = GRID) {
  return Math.round(v / step) * step;
}

/** Габариты предмета на плане с учётом поворота (rot = 0 | 90). */
export function footprint(item) {
  return item.rot === 90 ? { w: item.d, d: item.w } : { w: item.w, d: item.d };
}

export function itemRect(item) {
  const f = footprint(item);
  return { x: item.x, y: item.y, w: f.w, h: f.d };
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function clampToRoom(item, room) {
  const f = footprint(item);
  const x = Math.min(Math.max(0, item.x), Math.max(0, room.w - f.w));
  const y = Math.min(Math.max(0, item.y), Math.max(0, room.d - f.d));
  return { ...item, x, y };
}

/** id предметов, которые пересекаются с другими. */
export function findCollisions(items) {
  const bad = new Set();
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (rectsOverlap(itemRect(items[i]), itemRect(items[j]))) {
        bad.add(items[i].uid);
        bad.add(items[j].uid);
      }
    }
  }
  return bad;
}

export function fitsInRoom(item, room) {
  const f = footprint(item);
  return f.w <= room.w && f.d <= room.d;
}

export function roomStats(items, room) {
  const area = room.w * room.d;
  const used = items.reduce((s, it) => s + it.w * it.d, 0);
  return { area: area / 10000, used: used / 10000, percent: area ? Math.min(100, Math.round((used / area) * 100)) : 0 };
}

/** Простая раскладка: слева направо, строками. Возвращает новые координаты предмета. */
export function findFreeSpot(item, items, room) {
  const f = footprint(item);
  for (let y = 0; y + f.d <= room.d; y += 10) {
    for (let x = 0; x + f.w <= room.w; x += 10) {
      const rect = { x, y, w: f.w, h: f.d };
      if (!items.some((o) => rectsOverlap(rect, itemRect(o)))) return { x, y };
    }
  }
  return { x: 0, y: 0 };
}
