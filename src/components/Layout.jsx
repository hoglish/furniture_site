import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Drawers from './Drawers.jsx';
import CompareModal from './CompareModal.jsx';
import CommandPalette from './CommandPalette.jsx';
import QuizModal from './QuizModal.jsx';
import ChatWidget from './ChatWidget.jsx';
import { CookieNotice, ScrollProgress, ScrollTop, Toasts } from './Extras.jsx';

/** Каркас приложения: общие хедер, футер и все всплывающие элементы. Страницы рендерятся в <Outlet />. */
export default function Layout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); return; }
    }
    window.scrollTo(0, 0);
    if (first.current) { first.current = false; return; }
    mainRef.current?.focus({ preventScroll: true }); // скринридер объявит новую страницу
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); mainRef.current?.scrollIntoView(); }}>Перейти к содержимому</a>
      <ScrollProgress />
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1}><Outlet /></main>
      <Footer />
      <Drawers />
      <CompareModal />
      <CommandPalette />
      <QuizModal />
      <ChatWidget />
      <ScrollTop />
      <CookieNotice />
      <Toasts />
    </>
  );
}
