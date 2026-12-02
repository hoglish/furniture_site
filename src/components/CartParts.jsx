import { useState } from 'react';
import { Link } from 'react-router-dom';
import FurnitureArt from './FurnitureArt.jsx';
import Icon from './Icon.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../utils/format.js';
import { FREE_SHIPPING_FROM, applyPromo, lineTotal } from '../utils/cartUtils.js';

export function CartLine({ line }) {
  const { setQty, removeLine } = useStore();
  const link = line.product ? `/catalog/${line.product.id}` : '/configurator';
  return (
    <li className="cart-line">
      <Link to={link} className="cart-line__art" style={{ '--tone': line.color || '#8FA58B' }} aria-label={line.title}>
        <FurnitureArt type={line.type} color={line.color} />
      </Link>
      <div className="cart-line__info">
        <Link className="cart-line__title" to={link}>{line.title}</Link>
        {line.custom && <span className="muted">Индивидуальная сборка</span>}
        <span className="cart-line__price">{formatPrice(line.price)}</span>
        <div className="qty" role="group" aria-label={`Количество: ${line.title}`}>
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => setQty(line.key, line.qty - 1)} aria-label="Уменьшить количество"><Icon name="minus" /></button>
          <output aria-live="polite">{line.qty}</output>
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => setQty(line.key, line.qty + 1)} aria-label="Увеличить количество" disabled={line.qty >= 10}><Icon name="plus" /></button>
        </div>
      </div>
      <div className="cart-line__side">
        <strong>{formatPrice(lineTotal(line))}</strong>
        <button type="button" className="icon-btn icon-btn--sm" onClick={() => removeLine(line.key)} aria-label={`Удалить «${line.title}» из корзины`}><Icon name="trash" /></button>
      </div>
    </li>
  );
}

export function ShippingProgress({ totals }) {
  return (
    <div className="progress-ship">
      <p className="progress-ship__text">
        {totals.left > 0 ? <>До бесплатной доставки: <strong>{formatPrice(totals.left)}</strong></> : <><Icon name="check" /> Доставка бесплатная</>}
      </p>
      <div className="progress-ship__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={totals.progress} aria-label={`Бесплатная доставка от ${formatPrice(FREE_SHIPPING_FROM)}`}>
        <i style={{ width: `${totals.progress}%` }} />
      </div>
    </div>
  );
}

export function PromoBox() {
  const { promoCode, setPromoCode, totals } = useStore();
  const [value, setValue] = useState(promoCode);
  const [msg, setMsg] = useState(null);

  const apply = (e) => {
    e.preventDefault();
    const res = applyPromo(value, totals.subtotal);
    if (res.valid) { setPromoCode(res.code); setMsg({ ok: true, text: `Применён ${res.code}: ${res.message}` }); }
    else { setPromoCode(''); setMsg({ ok: false, text: res.message }); }
  };
  const clear = () => { setPromoCode(''); setValue(''); setMsg(null); };

  return (
    <form className="promo" onSubmit={apply} noValidate>
      <label className="form-field__label" htmlFor="promo-input">Промокод</label>
      <div className="promo__row">
        <input id="promo-input" className="form-field__input" value={value} onChange={(e) => setValue(e.target.value)} placeholder="DUB10 или WELCOME" autoComplete="off" aria-describedby="promo-msg" />
        <button className="button button--secondary" type="submit">Применить</button>
        {promoCode && <button className="button button--ghost" type="button" onClick={clear}>Сбросить</button>}
      </div>
      <p id="promo-msg" className={`promo__msg ${msg ? (msg.ok ? 'is-ok' : 'is-bad') : ''}`} role="status">{msg?.text || (promoCode && totals.promo.valid ? `Применён ${promoCode}: ${totals.promo.message}` : '')}</p>
    </form>
  );
}

export function Totals({ totals }) {
  return (
    <dl className="totals">
      <div><dt>Товары</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="totals__discount"><dt>Скидка</dt><dd>−{formatPrice(totals.discount)}</dd></div>}
      <div><dt>Доставка</dt><dd>{totals.shipping ? formatPrice(totals.shipping) : 'Бесплатно'}</dd></div>
      <div className="totals__total"><dt>Итого</dt><dd>{formatPrice(totals.total)}</dd></div>
    </dl>
  );
}
