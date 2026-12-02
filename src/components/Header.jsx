import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { NAV, SITE } from '../data/site.js';
import { useStore } from '../context/StoreContext.jsx';

function Badge({ n }) {
  if (!n) return null;
  return <span className="badge" aria-hidden="true">{n > 99 ? '99+' : n}</span>;
}

export default function Header() {
  const { theme, toggleTheme, count, favs, compare, setPanel, setCompareOpen, setPaletteOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', menuOpen);
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll'); };
  }, [menuOpen]);

  const openFav = () => { setMenuOpen(false); setPanel('fav'); };
  const openCompare = () => { setMenuOpen(false); setCompareOpen(true); };

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`} id="header">
      <div className="header__container">
        <Link to="/" className="logo" aria-label={`${SITE.name} — на главную`}>
          <span className="logo__key" aria-hidden="true"><Icon name="sofa" /></span>
          <span className="logo__text">{SITE.name}</span>
        </Link>

        <nav className={`nav ${menuOpen ? 'is-open' : ''}`} id="nav" aria-label="Основная навигация">
          <ul className="nav__list">
            {NAV.map((item) => (
              <li className="nav__item" key={item.to}>
                <NavLink to={item.to} end={item.end} className={({ isActive }) => `nav__link ${isActive ? 'nav__link--active' : ''}`}>
                  {item.label}{item.isNew && <span className="nav__new">new</span>}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="nav__extra">
            <button className="button button--secondary" type="button" onClick={openFav}><Icon name="heart" /> Избранное</button>
            <button className="button button--secondary" type="button" onClick={openCompare}><Icon name="compare" /> Сравнение</button>
          </div>
        </nav>

        <div className="header__tools">
          <button className="icon-btn" type="button" onClick={() => setPaletteOpen(true)} aria-label="Поиск по сайту (Ctrl+K)" title="Поиск (Ctrl+K)"><Icon name="search" /></button>
          <button className="icon-btn icon-btn--extra" type="button" onClick={openFav} aria-label={`Избранное${favs.length ? `, товаров: ${favs.length}` : ''}`} title="Избранное"><Icon name="heart" /><Badge n={favs.length} /></button>
          <button className="icon-btn icon-btn--extra" type="button" onClick={openCompare} aria-label={`Сравнение${compare.length ? `, товаров: ${compare.length}` : ''}`} title="Сравнение"><Icon name="compare" /><Badge n={compare.length} /></button>
          <button className="icon-btn icon-btn--cart" type="button" data-cart-btn onClick={() => setPanel('cart')} aria-label={`Корзина${count ? `, товаров: ${count}` : ''}`} title="Корзина"><Icon name="cart" /><Badge n={count} /></button>
          <button className="theme-toggle icon-btn" type="button" onClick={toggleTheme} aria-label="Переключить тему" aria-pressed={theme === 'dark'} title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <button className={`burger icon-btn ${menuOpen ? 'is-open' : ''}`} type="button" onClick={() => setMenuOpen((o) => !o)} aria-label="Меню" aria-expanded={menuOpen} aria-controls="nav">
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
