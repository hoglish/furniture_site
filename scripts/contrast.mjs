// Проверка контраста WCAG 2.1 для цветовых пар сайта (обе темы). Запуск: npm run contrast
const themes = {
  light: { bg: '#F6F2EA', surface: '#FFFFFF', surface2: '#EDE7DA', text: '#1E2A22', muted: '#56625B', primary: '#1F4D3A', onPrimary: '#FFFFFF', primarySoft: '#DCE8E0', accent: '#A94B24', danger: '#B3261E', ok: '#1F6B45', line: '#D9D1C1', badgeText: '#FFFFFF', star: '#A8700A' },
  dark: { bg: '#141B17', surface: '#1C2620', surface2: '#25322A', text: '#EDEAE2', muted: '#A9B5AD', primary: '#8FD1AE', onPrimary: '#0F1A14', primarySoft: '#26382E', accent: '#E8A07B', danger: '#FF9A93', ok: '#7FD1A0', line: '#34443A', badgeText: '#1A1008', star: '#F0B84A' },
};
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [передний план, фон, минимум, описание]
const pairs = [
  ['text', 'bg', 4.5, 'Основной текст на фоне'], ['text', 'surface', 4.5, 'Текст на карточках'], ['text', 'surface2', 4.5, 'Текст на подвале/табличных фонах'],
  ['muted', 'bg', 4.5, 'Вторичный текст на фоне'], ['muted', 'surface', 4.5, 'Вторичный текст на карточках'], ['muted', 'surface2', 4.5, 'Вторичный текст в подвале'],
  ['primary', 'bg', 4.5, 'Ссылки и вторичные кнопки'], ['primary', 'surface', 4.5, 'Ссылки на карточках'], ['primary', 'primarySoft', 4.5, 'Активный пункт меню'],
  ['onPrimary', 'primary', 4.5, 'Текст основной кнопки'], ['accent', 'bg', 4.5, 'Акцентный текст (eyebrow, «нет в наличии»)'], ['accent', 'surface', 4.5, 'Акцентный текст на карточках'],
  ['badgeText', 'accent', 4.5, 'Текст бейджей на акценте'], ['danger', 'surface', 4.5, 'Тексты ошибок'], ['danger', 'bg', 4.5, 'Тексты ошибок на фоне'],
  ['ok', 'surface', 4.5, 'Статус «В наличии»'], ['ok', 'bg', 4.5, 'Сообщения об успехе'],
  ['primary', 'bg', 3, 'Контур фокуса / границы элементов (UI, ≥3)'], ['star', 'surface', 3, 'Звёзды рейтинга (UI, ≥3)'],
];
let fail = 0;
for (const [name, t] of Object.entries(themes)) {
  console.log(`\n== ${name} ==`);
  for (const [fg, bg, min, d] of pairs) {
    const r = ratio(t[fg], t[bg]);
    const ok = r >= min;
    if (!ok) fail++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${r.toFixed(2).padStart(5)} (≥${min})  ${fg}/${bg} — ${d}`);
  }
}
console.log(fail ? `\nПроблем: ${fail}` : '\nВсе пары проходят WCAG AA');
process.exitCode = fail ? 1 : 0;
