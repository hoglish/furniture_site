import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { readLS, writeLS } from '../hooks/useLocalStorage.js';

export function Toasts() {
  const { toasts, dismissToast, setPanel } = useStore();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span>{t.text}</span>
          {t.action === 'cart' && <button type="button" className="toast__action" onClick={() => { setPanel('cart'); dismissToast(t.id); }}>Корзина</button>}
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => dismissToast(t.id)} aria-label="Закрыть уведомление"><Icon name="close" /></button>
        </div>
      ))}
    </div>
  );
}

export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  return <div className="progress-bar" aria-hidden="true"><i style={{ width: `${p}%` }} /></div>;
}

/** Кнопка «наверх» в виде табурета. */
export function ScrollTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const go = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <button type="button" className={`scroll-top ${show ? 'is-visible' : ''}`} onClick={go} aria-label="Наверх" tabIndex={show ? 0 : -1}>
      <svg viewBox="0 0 40 44" aria-hidden="true" focusable="false">
        <rect x="6" y="8" width="28" height="12" rx="6" fill="currentColor" opacity=".25" />
        <path d="M20 17V7m-5 5 5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11 20 8 38M29 20l3 18M20 20v18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function CookieNotice() {
  const [hidden, setHidden] = useState(() => Boolean(readLS('notice', false)));
  if (hidden) return null;
  return (
    <div className="notice" role="region" aria-label="Уведомление о хранении данных">
      <p>Корзина, избранное и настройки хранятся в вашем браузере (localStorage). Мы не передаём их третьим лицам. <Link to="/privacy">Подробнее</Link></p>
      <button type="button" className="button button--sm" onClick={() => { writeLS('notice', true); setHidden(true); }}>Понятно</button>
    </div>
  );
}
