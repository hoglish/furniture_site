import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FormField from '../components/FormField.jsx';
import Icon from '../components/Icon.jsx';
import { Totals } from '../components/CartParts.jsx';
import { submitOrder } from '../api/productsApi.js';
import { useStore } from '../context/StoreContext.jsx';
import { readLS, removeLS, writeLS } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { TOPICS, SERVICES } from '../data/site.js';
import { confetti } from '../utils/confetti.js';
import { formatPrice } from '../utils/format.js';
import { hasErrors, maskPhone, validateOrder } from '../utils/formValidation.js';

const EMPTY = { name: '', email: '', phone: '', date: '', topic: '', comment: '', agreement: false };
const FIELD_LABELS = { name: 'Имя', email: 'E-mail', phone: 'Телефон', date: 'Дата связи', topic: 'Тема заявки', comment: 'Комментарий', agreement: 'Согласие' };

/** Форма заявки: controlled-поля, валидация по blur и при отправке, черновик в localStorage, имитация отправки. */
export default function OrderPage() {
  usePageMeta('Оформление заявки', 'Оставьте заявку — менеджер перезвонит в течение часа.');
  const [params] = useSearchParams();
  const { products, lines, totals, clearCart } = useStore();
  const fromCart = params.get('from') === 'cart';
  const productId = params.get('product');
  const serviceId = params.get('service');
  const product = useMemo(() => products.find((p) => String(p.id) === productId), [products, productId]);
  const service = SERVICES.find((s) => s.id === serviceId);

  const [values, setValues] = useState(() => {
    const draft = readLS('orderDraft', null);
    const base = { ...EMPTY, ...(draft || {}), agreement: false };
    const topic = params.get('topic') || (productId || fromCart ? 'product' : '');
    return topic ? { ...base, topic } : base;
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | fail
  const [orderId, setOrderId] = useState('');
  const [failMsg, setFailMsg] = useState('');
  const formRef = useRef(null);
  const summaryRef = useRef(null);
  const hadDraft = useRef(Boolean(readLS('orderDraft', null)));

  // автосохранение черновика (без согласия — его нужно подтверждать каждый раз)
  useEffect(() => {
    if (status === 'done') return;
    const { agreement, ...rest } = values;
    if (Object.values(rest).some(Boolean)) writeLS('orderDraft', rest);
  }, [values, status]);

  const today = new Date().toISOString().slice(0, 10);

  const setField = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name] || errors[name]) setErrors((e) => { const ne = { ...validateOrder(next) }; return { ...e, [name]: ne[name] }; });
  };
  const onChange = (e) => {
    const { name, type, checked, value } = e.target;
    setField(name, type === 'checkbox' ? checked : name === 'phone' ? maskPhone(value) : value);
  };
  const onBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((er) => ({ ...er, [name]: validateOrder(values)[name] }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validateOrder(values);
    setErrors(errs);
    setTouched(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true])));
    if (hasErrors(errs)) {
      setStatus('idle');
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }
    setStatus('sending');
    try {
      const res = await submitOrder({
        ...values,
        items: fromCart ? lines.map((l) => ({ id: l.id, title: l.title, qty: l.qty, price: l.price })) : product ? [{ id: product.id, title: product.title, qty: 1, price: product.price }] : [],
        total: fromCart ? totals.total : product?.price || 0,
      });
      setOrderId(res.id);
      setStatus('done');
      removeLS('orderDraft');
      if (fromCart) clearCart();
      confetti();
    } catch (err) {
      setFailMsg(err.message || 'Не удалось отправить заявку');
      setStatus('fail');
    }
  };

  const reset = () => { setValues(EMPTY); setErrors({}); setTouched({}); removeLS('orderDraft'); hadDraft.current = false; };
  const errorList = Object.entries(errors).filter(([, v]) => v);

  if (status === 'done') {
    return (
      <div className="container section">
        <div className="state state--ok" role="status">
          <Icon name="check" className="state__icon" />
          <h1 className="state__title">Заявка принята</h1>
          <p className="state__text">Номер заявки: <strong>{orderId}</strong>. Менеджер свяжется с вами по телефону {values.phone} в течение часа в рабочее время.</p>
          <p className="muted">Это учебная имитация: данные сохранены только в вашем браузере.</p>
          <div className="state__actions"><Link className="button" to="/catalog">Продолжить покупки</Link><Link className="button button--secondary" to="/">На главную</Link></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Заявка' }]} />
      <h1>Оформление заявки</h1>
      <div className="order-layout">
        <form className="order-form" ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={errorList.length ? 'form-errors' : undefined}>
          {hadDraft.current && !touched.name && <p className="notice-inline" role="status">Мы восстановили ваш черновик. <button type="button" className="link-btn" onClick={reset}>Очистить</button></p>}

          {errorList.length > 0 && (
            <div className="error-summary" id="form-errors" role="alert" tabIndex={-1} ref={summaryRef}>
              <strong>Проверьте форму:</strong>
              <ul>{errorList.map(([k, v]) => <li key={k}><a href={`#order-${k}`} onClick={(e) => { e.preventDefault(); formRef.current.elements[k]?.focus(); }}>{FIELD_LABELS[k]}: {v}</a></li>)}</ul>
            </div>
          )}
          {status === 'fail' && <div className="error-summary" role="alert"><strong>{failMsg}</strong> Попробуйте ещё раз.</div>}

          {product && <p className="order-form__selected">Товар: <Link to={`/catalog/${product.id}`}>{product.title}</Link> — {formatPrice(product.price)}</p>}
          {service && <p className="order-form__selected">Услуга: {service.title}</p>}

          <FormField label="Имя" name="name" value={values.name} onChange={onChange} onBlur={onBlur} error={errors.name} placeholder="Введите ваше имя" autoComplete="given-name" required />
          <FormField label="E-mail" name="email" type="email" value={values.email} onChange={onChange} onBlur={onBlur} error={errors.email} placeholder="example@mail.ru" autoComplete="email" required />
          <FormField label="Телефон" name="phone" type="tel" inputMode="tel" value={values.phone} onChange={onChange} onBlur={onBlur} error={errors.phone} placeholder="+7 (900) 000-00-00" hint="Формат: +7 (900) 000-00-00" autoComplete="tel" required />
          <div className="form-row">
            <FormField label="Дата связи" name="date" type="date" min={today} value={values.date} onChange={onChange} onBlur={onBlur} error={errors.date} />
            <FormField as="select" label="Тема заявки" name="topic" value={values.topic} onChange={onChange} onBlur={onBlur} error={errors.topic} required>
              <option value="">Выберите тему</option>
              {TOPICS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </FormField>
          </div>
          <FormField as="textarea" label={`Комментарий (${values.comment.length}/500)`} name="comment" rows={4} value={values.comment} onChange={onChange} onBlur={onBlur} error={errors.comment} placeholder="Размеры, цвет, удобное время для звонка…" />
          <FormField type="checkbox" label={<>Я согласен на обработку персональных данных (<Link to="/privacy">политика</Link>)</>} name="agreement" value={values.agreement} onChange={onChange} onBlur={onBlur} error={errors.agreement} />

          <div className="order-form__actions">
            <button className="button button--lg" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Отправляем…' : 'Отправить заявку'}</button>
            <button className="button button--ghost" type="button" onClick={reset} disabled={status === 'sending'}>Очистить форму</button>
          </div>
        </form>

        {fromCart && (
          <aside className="cart-summary" aria-label="Состав заказа">
            <h2 className="h3">Ваш заказ</h2>
            {lines.length === 0 ? <p className="muted">Корзина пуста. <Link to="/catalog">В каталог</Link></p> : (
              <>
                <ul className="mini-list">{lines.map((l) => <li key={l.key}><span>{l.title} × {l.qty}</span><strong>{formatPrice(l.price * l.qty)}</strong></li>)}</ul>
                <Totals totals={totals} />
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
