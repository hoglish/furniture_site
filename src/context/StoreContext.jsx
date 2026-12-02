import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { getCategories, getProducts } from '../api/productsApi.js';
import { useAsync } from '../hooks/useAsync.js';
import { useLocalStorage, writeLS } from '../hooks/useLocalStorage.js';
import { cartCount, cartTotals, resolveLines } from '../utils/cartUtils.js';
import { encodeConfig, calcConfigPrice, describeConfig, COLORS, sanitizeConfig } from '../utils/configuratorUtils.js';
import { flyToCart } from '../utils/fly.js';

const StoreContext = createContext(null);
export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore должен вызываться внутри <StoreProvider>');
  return ctx;
};

const MAX_QTY = 10;
const MAX_COMPARE = 3;

function applyTheme(t) {
  const root = document.documentElement;
  root.dataset.theme = t;
  root.style.colorScheme = t;
  const meta = document.getElementById('metaTheme');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#141B17' : '#F6F2EA');
  writeLS('theme', t);
}

export function StoreProvider({ children }) {
  // ---- Каталог (загрузка, ошибка, повтор) ----
  const catalog = useAsync(async () => {
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    return { products, categories };
  }, []);
  const products = useMemo(() => catalog.data?.products ?? [], [catalog.data]);
  const categories = useMemo(() => catalog.data?.categories ?? [], [catalog.data]);

  // ---- Тема (особенная функция №8) ----
  const [theme, setThemeState] = useState(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
  useLayoutEffect(() => { applyTheme(theme); }, [theme]);
  const toggleTheme = useCallback((evt) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { setThemeState(next); return; }
    const r = evt?.currentTarget?.getBoundingClientRect?.();
    const x = r ? r.left + r.width / 2 : window.innerWidth - 40;
    const y = r ? r.top + r.height / 2 : 40;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const vt = document.startViewTransition(() => { flushSync(() => setThemeState(next)); });
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});
  }, [theme]);

  // ---- Персистентное состояние ----
  const [cart, setCart] = useLocalStorage('cart', []);
  const [promoCode, setPromoCode] = useLocalStorage('promo', '');
  const [favs, setFavs] = useLocalStorage('favs', []);
  const [compare, setCompare] = useLocalStorage('compare', []);
  const [recent, setRecent] = useLocalStorage('recent', []);

  // ---- UI-состояние ----
  const [panel, setPanel] = useState(null); // 'cart' | 'fav' | null
  const [compareOpen, setCompareOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const toast = useCallback((text, opts = {}) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text, ...opts }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), opts.ms || 4000);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  // ---- Производные значения корзины ----
  const lines = useMemo(() => resolveLines(cart, products), [cart, products]);
  const totals = useMemo(() => cartTotals(lines, promoCode), [lines, promoCode]);
  const count = cartCount(lines);

  // ---- Корзина (особенная функция №6) ----
  const addToCart = useCallback((id, opts = {}) => {
    const p = products.find((x) => String(x.id) === String(id));
    if (!p) return;
    if (p.stock <= 0) { toast('Этого товара нет в наличии'); return; }
    const color = opts.color || p.colors[0]?.hex;
    const key = `${p.id}:${color}`;
    const qty = opts.qty || 1;
    setCart((c) => {
      const ex = c.find((l) => l.key === key);
      if (ex) return c.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l));
      return [...c, { key, id: p.id, qty, color }];
    });
    flyToCart(opts.srcEl, color);
    toast(`«${p.title}» добавлен в корзину`, { action: 'cart' });
  }, [products, setCart, toast]);

  const addCustomToCart = useCallback((rawConfig, srcEl) => {
    const cfg = sanitizeConfig(rawConfig);
    const key = `cfg:${encodeConfig(cfg)}`;
    const hex = COLORS.find((c) => c.id === cfg.color)?.hex;
    const custom = { title: `${describeConfig(cfg)}`, price: calcConfigPrice(cfg), type: cfg.type, color: hex, config: cfg };
    setCart((c) => (c.some((l) => l.key === key)
      ? c.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l))
      : [...c, { key, id: key, qty: 1, custom }]));
    flyToCart(srcEl, hex);
    toast('Ваша конфигурация добавлена в корзину', { action: 'cart' });
  }, [setCart, toast]);

  const setQty = useCallback((key, qty) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))));
  }, [setCart]);
  const removeLine = useCallback((key) => setCart((c) => c.filter((l) => l.key !== key)), [setCart]);
  const clearCart = useCallback(() => { setCart([]); setPromoCode(''); }, [setCart, setPromoCode]);

  // ---- Избранное (№7) ----
  const toggleFav = useCallback((id) => {
    const has = favs.includes(id);
    setFavs(has ? favs.filter((x) => x !== id) : [...favs, id]);
    toast(has ? 'Убрано из избранного' : 'Добавлено в избранное');
  }, [favs, setFavs, toast]);
  const isFav = useCallback((id) => favs.includes(id), [favs]);

  const pushRecent = useCallback((id) => {
    setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 6));
  }, [setRecent]);

  // ---- Сравнение (№5) ----
  const toggleCompare = useCallback((id) => {
    if (compare.includes(id)) { setCompare(compare.filter((x) => x !== id)); return; }
    if (compare.length >= MAX_COMPARE) { toast(`Сравнивать можно до ${MAX_COMPARE} товаров`); return; }
    setCompare([...compare, id]);
    toast('Добавлено к сравнению');
  }, [compare, setCompare, toast]);
  const inCompare = useCallback((id) => compare.includes(id), [compare]);

  // ---- Горячие клавиши: Ctrl+K и «/» открывают поиск (№4) ----
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen(true); }
      else if (e.key === '/' && !typing) { e.preventDefault(); setPaletteOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo(() => ({
    products, categories,
    catalogLoading: catalog.loading, catalogError: catalog.error, reloadCatalog: catalog.reload,
    theme, toggleTheme,
    cart, lines, totals, count, promoCode, setPromoCode,
    addToCart, addCustomToCart, setQty, removeLine, clearCart,
    favs, toggleFav, isFav, recent, pushRecent,
    compare, toggleCompare, inCompare, setCompare,
    panel, setPanel, compareOpen, setCompareOpen, paletteOpen, setPaletteOpen, quizOpen, setQuizOpen,
    toasts, toast, dismissToast,
  }), [products, categories, catalog.loading, catalog.error, catalog.reload, theme, toggleTheme, cart, lines, totals, count, promoCode, setPromoCode,
    addToCart, addCustomToCart, setQty, removeLine, clearCart, favs, toggleFav, isFav, recent, pushRecent, compare, toggleCompare, inCompare, setCompare,
    panel, compareOpen, paletteOpen, quizOpen, toasts, toast, dismissToast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
