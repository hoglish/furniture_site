// Автоаудит SPA: обходит все маршруты на 4 ширинах экрана и проверяет консоль, семантику, a11y и адаптив.
// Подготовка (один раз):   npm i -D playwright && npx playwright install chromium   (по желанию: npm i -D axe-core)
// Запуск:                  npm run build && npm run preview   (в другом терминале)  →  npm run audit
// Свой адрес:              node scripts/audit.mjs http://localhost:4173
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Нужен playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
let axeSource = null;
try { axeSource = (await import('node:fs')).readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { /* axe не установлен — пропускаем */ }

const BASE = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const ROUTES = ['/', '/catalog', '/catalog/1', '/catalog/999', '/category/sofas', '/category/nope', '/order', '/order?from=cart', '/cart', '/configurator', '/planner', '/services', '/reviews', '/contacts', '/privacy', '/unknown-page'];
const WIDTHS = [320, 375, 768, 1280];
const THEMES = ['light', 'dark'];

const inPage = () => {
  const out = [];
  const name = (el) => (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby').split(' ')[0])?.textContent || el.textContent || el.getAttribute('title') || '').trim();
  const h1 = document.querySelectorAll('h1').length;
  if (h1 !== 1) out.push(`h1: найдено ${h1}, нужен ровно 1`);
  if (!document.documentElement.lang) out.push('html без lang');
  if (!document.title.trim()) out.push('пустой <title>');
  if (document.querySelectorAll('main').length !== 1) out.push('должен быть ровно один <main>');
  document.querySelectorAll('img').forEach((i) => { if (!i.hasAttribute('alt')) out.push(`img без alt: ${i.src}`); });
  document.querySelectorAll('button, a[href]').forEach((el) => { if (!name(el)) out.push(`нет доступного имени: <${el.tagName.toLowerCase()} class="${el.className}">`); });
  document.querySelectorAll('input:not([type=hidden]), select, textarea').forEach((el) => {
    const labelled = el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
    if (!labelled) out.push(`поле без подписи: ${el.name || el.id || el.type}`);
  });
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (dup.length) out.push(`дубли id: ${[...new Set(dup)].join(', ')}`);
  const headings = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => +h.tagName[1]);
  headings.forEach((lvl, i) => { if (i && lvl - headings[i - 1] > 1) out.push(`пропуск уровня заголовков: h${headings[i - 1]} → h${lvl}`); });
  const over = document.documentElement.scrollWidth - window.innerWidth;
  if (over > 1) out.push(`горизонтальная прокрутка: +${over}px`);
  document.querySelectorAll('button, a[href], input, select, summary').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width && r.height && (r.width < 24 || r.height < 24) && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.visually-hidden')) out.push(`цель нажатия <24px: ${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${Math.round(r.width)}×${Math.round(r.height)}`);
  });
  return out;
};

const browser = await chromium.launch();
const rows = [];
let problems = 0;
for (const theme of THEMES) {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: theme });
    for (const route of ROUTES) {
      const page = await ctx.newPage();
      const issues = [];
      page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) issues.push(`console.${m.type()}: ${m.text().slice(0, 200)}`); });
      page.on('pageerror', (e) => issues.push(`pageerror: ${e.message.slice(0, 200)}`));
      page.on('requestfailed', (r) => issues.push(`запрос не удался: ${r.url()}`));
      await page.goto(BASE + route, { waitUntil: 'networkidle' }).catch((e) => issues.push(`goto: ${e.message}`));
      await page.waitForTimeout(500);
      issues.push(...await page.evaluate(inPage));
      if (axeSource) {
        await page.evaluate(axeSource);
        const res = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
        res.violations.forEach((v) => issues.push(`axe [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`));
      }
      problems += issues.length;
      rows.push({ theme, width, route, issues });
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();

mkdirSync('audit-report', { recursive: true });
writeFileSync('audit-report/audit.json', JSON.stringify(rows, null, 2));
const bad = rows.filter((r) => r.issues.length);
const md = [`# Отчёт автоаудита`, ``, `Адрес: ${BASE} · проверок: ${rows.length} · с замечаниями: ${bad.length} · axe: ${axeSource ? 'да' : 'нет (не установлен)'}`, ``,
  ...(bad.length ? bad.flatMap((r) => [`## ${r.route} — ${r.width}px, ${r.theme}`, ...r.issues.map((i) => `- ${i}`), ``]) : ['Замечаний нет.'])].join('\n');
writeFileSync('audit-report/audit.md', md);
console.log(`Готово: ${rows.length} проверок, замечаний: ${problems}. Отчёт: audit-report/audit.md`);
process.exitCode = problems ? 1 : 0;
