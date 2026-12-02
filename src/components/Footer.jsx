import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { CONTACTS, NAV, SITE } from '../data/site.js';
import { useStore } from '../context/StoreContext.jsx';
import { validateSubscribe } from '../utils/formValidation.js';
import { readLS, writeLS } from '../hooks/useLocalStorage.js';

export default function Footer() {
  const { toast } = useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validateSubscribe(email);
    if (errs.email) { setError(errs.email); return; }
    setError('');
    writeLS('subscribers', [...new Set([...readLS('subscribers', []), email.trim()])]);
    setEmail('');
    toast('Спасибо! Вы подписаны на новости');
  };

  return (
    <footer className="footer" id="contacts">
      <div className="footer__container">
        <div className="footer__brand">
          <Link to="/" className="logo logo--footer" aria-label={SITE.name}>
            <span className="logo__key" aria-hidden="true"><Icon name="sofa" /></span>
            <span className="logo__text">{SITE.name}</span>
          </Link>
          <p className="footer__about">Диваны, кресла, столы и системы хранения для дома. Делаем так, чтобы мебель была удобной, красивой и служила десятилетиями.</p>
          <form className="subscribe" onSubmit={onSubmit} noValidate>
            <label className="visually-hidden" htmlFor="subscribe-email">Ваш e-mail</label>
            <input className="subscribe__input" id="subscribe-email" name="email" type="email" placeholder="Ваш e-mail для новостей" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'subscribe-error' : undefined} />
            <button className="button subscribe__button" type="submit">Подписаться</button>
            {error && <p className="form-field__error subscribe__error" id="subscribe-error">{error}</p>}
          </form>
        </div>

        <nav className="footer__col" aria-label="Разделы сайта">
          <h2 className="footer__title">Разделы</h2>
          <ul className="footer__list">
            {NAV.map((n) => <li key={n.to}><Link className="footer__link" to={n.to}>{n.label}</Link></li>)}
          </ul>
        </nav>

        <div className="footer__col">
          <h2 className="footer__title">Покупателям</h2>
          <ul className="footer__list">
            <li><Link className="footer__link" to="/#faq">Доставка и оплата</Link></li>
            <li><Link className="footer__link" to="/#faq">Гарантия и возврат</Link></li>
            <li><Link className="footer__link" to="/services">Сборка и ремонт</Link></li>
          </ul>
        </div>

        <div className="footer__col">
          <h2 className="footer__title">Контакты</h2>
          <ul className="footer__list footer__contacts">
            <li><a className="footer__link" href={CONTACTS.phoneHref}>{CONTACTS.phone}</a></li>
            <li><a className="footer__link" href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a></li>
            <li>{CONTACTS.address}</li>
            <li>{CONTACTS.hours}</li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <p className="footer__copyright">&copy; 2026 {SITE.name}. Все права защищены. <span className="footer__sep" aria-hidden="true">·</span> <Link className="footer__link footer__legal" to="/privacy">Конфиденциальность</Link></p>
        <p className="footer__discipline">{SITE.tagline}</p>
      </div>
    </footer>
  );
}
