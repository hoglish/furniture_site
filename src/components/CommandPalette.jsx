import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from './Modal.jsx';
import Icon from './Icon.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { NAV } from '../data/site.js';
import { formatPrice, formatCount } from '../utils/format.js';
import { normalize } from '../utils/productUtils.js';

/** Особенная функция №4: быстрый поиск по сайту (Ctrl+K или «/»): товары, страницы, действия. */
export default function CommandPalette() {
  const { paletteOpen, setPaletteOpen, products, toggleTheme, setPanel, setQuizOpen, setCompareOpen, count } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const actions = [
      { id: 'a-cart', group: 'Действия', label: `Открыть корзину${count ? ` (${formatCount(count, ['товар', 'товара', 'товаров'])})` : ''}`, run: () => setPanel('cart') },
      { id: 'a-quiz', group: 'Действия', label: 'Подбор мебели за минуту', run: () => setQuizOpen(true) },
      { id: 'a-compare', group: 'Действия', label: 'Открыть сравнение', run: () => setCompareOpen(true) },
      { id: 'a-theme', group: 'Действия', label: 'Переключить тему', run: () => toggleTheme() },
    ];
    const pages = NAV.map((n) => ({ id: `p-${n.to}`, group: 'Страницы', label: n.label, run: () => navigate(n.to) }));
    const goods = products.map((p) => ({ id: `g-${p.id}`, group: 'Товары', label: p.title, hint: formatPrice(p.price), search: `${p.title} ${p.material}`, run: () => navigate(`/catalog/${p.id}`) }));
    const all = [...goods, ...pages, ...actions];
    const n = normalize(q);
    if (!n) return [...goods.slice(0, 4), ...pages.slice(0, 4), ...actions];
    return all.filter((it) => normalize(it.search || it.label).includes(n)).slice(0, 9);
  }, [q, products, navigate, setPanel, setQuizOpen, setCompareOpen, toggleTheme, count]);

  useEffect(() => { setIdx(0); }, [q]);
  useEffect(() => { if (paletteOpen) { setQ(''); setTimeout(() => inputRef.current?.focus(), 30); } }, [paletteOpen]);

  const run = (item) => { if (!item) return; setPaletteOpen(false); item.run(); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(items.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(items[idx]); }
  };

  return (
    <Modal open={paletteOpen} onClose={() => setPaletteOpen(false)} title="Поиск по сайту" titleId="palette-title" className="modal--palette" hideTitle>
      <div className="palette">
        <div className="search-field">
          <Icon name="search" />
          <input ref={inputRef} className="search-field__input" type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={items[idx] ? `opt-${items[idx].id}` : undefined} aria-autocomplete="list" placeholder="Товар, страница или действие…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} autoComplete="off" />
        </div>
        <ul className="palette__list" id="palette-list" role="listbox" aria-label="Результаты">
          {items.length === 0 && <li className="palette__empty" role="presentation">Ничего не найдено</li>}
          {items.map((it, i) => (
            <li key={it.id} id={`opt-${it.id}`} role="option" aria-selected={i === idx} className={`palette__item ${i === idx ? 'is-active' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => run(it)}>
              <span className="palette__group">{it.group}</span>
              <span className="palette__label">{it.label}</span>
              {it.hint && <span className="palette__hint">{it.hint}</span>}
            </li>
          ))}
        </ul>
        <p className="palette__foot muted"><kbd>↑</kbd> <kbd>↓</kbd> выбор · <kbd>Enter</kbd> открыть · <kbd>Esc</kbd> закрыть</p>
      </div>
    </Modal>
  );
}
