import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FormField from '../components/FormField.jsx';
import Icon from '../components/Icon.jsx';
import { CONTACTS } from '../data/site.js';
import { useStore } from '../context/StoreContext.jsx';
import { readLS, writeLS } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { hasErrors, validateFeedback } from '../utils/formValidation.js';

export default function ContactsPage() {
  usePageMeta('Контакты', `Салон-магазин: ${CONTACTS.address}. Телефон ${CONTACTS.phone}, ${CONTACTS.hours}.`);
  const { toast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const onChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined })); setSent(false); };
  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validateFeedback(form);
    setErrors(errs);
    if (hasErrors(errs)) return;
    writeLS('feedback', [...readLS('feedback', []), { ...form, at: new Date().toISOString() }].slice(-20));
    setForm({ name: '', email: '', message: '' });
    setSent(true);
    toast('Сообщение отправлено');
  };

  return (
    <div className="container section">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Контакты' }]} />
      <h1>Контакты</h1>
      <div className="contacts">
        <div>
          <ul className="contact-list">
            <li><Icon name="phone" /><div><strong>Телефон</strong><a href={CONTACTS.phoneHref}>{CONTACTS.phone}</a></div></li>
            <li><Icon name="mail" /><div><strong>E-mail</strong><a href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a></div></li>
            <li><Icon name="pin" /><div><strong>Адрес салона</strong><span>{CONTACTS.address}</span></div></li>
            <li><Icon name="clock" /><div><strong>Режим работы</strong><span>{CONTACTS.hours}</span></div></li>
          </ul>
          <figure className="map">
            <svg viewBox="0 0 400 240" role="img" aria-label="Схема проезда: салон на Фрунзенской набережной рядом с Москвой-рекой">
              <rect width="400" height="240" fill="var(--surface-2)" />
              <path d="M-10 190C80 150 140 210 230 170S360 120 420 140V250H-10z" fill="#9fc3d6" opacity=".7" />
              <path d="M0 60H400M0 120H400M90 0V240M250 0V240" stroke="var(--line)" strokeWidth="10" />
              <path d="M0 60H400M0 120H400M90 0V240M250 0V240" stroke="var(--surface)" strokeWidth="6" />
              <circle cx="250" cy="120" r="24" fill="var(--primary)" opacity=".18" />
              <path d="M250 134s10-8.500 10-16a10 10 0 0 0-20 0c0 7.500 10 16 10 16z" fill="var(--accent)" /><circle cx="250" cy="118" r="3.500" fill="#fff" />
              <text x="262" y="100" fontSize="13" fill="var(--text)" fontWeight="600">Дубрава</text>
              <text x="14" y="208" fontSize="11" fill="var(--muted)">Москва-река</text>
            </svg>
            <figcaption className="muted">Схема условная. Метро «Спортивная» — 10 минут пешком.</figcaption>
          </figure>
        </div>

        <form className="order-form" onSubmit={onSubmit} noValidate>
          <h2 className="h3">Написать нам</h2>
          {sent && <p className="notice-inline" role="status"><Icon name="check" /> Сообщение отправлено. Мы ответим на e-mail в течение рабочего дня.</p>}
          <FormField label="Имя" name="name" value={form.name} onChange={onChange} error={errors.name} autoComplete="given-name" />
          <FormField label="E-mail" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} autoComplete="email" />
          <FormField as="textarea" label="Сообщение" name="message" rows={5} value={form.message} onChange={onChange} error={errors.message} />
          <button className="button button--lg" type="submit">Отправить</button>
        </form>
      </div>
    </div>
  );
}
