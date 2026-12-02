import { useId, useState } from 'react';
import { PLANS, ZONES, calcDelivery, monthlyPayment, overpayment } from '../utils/installment.js';
import { formatPrice } from '../utils/format.js';

/** Особенная функция №10: калькулятор рассрочки и доставки. */
export default function Calculators({ price }) {
  const uid = useId();
  const [tab, setTab] = useState('installment');
  const [months, setMonths] = useState(12);
  const [zone, setZone] = useState('mkad');
  const [km, setKm] = useState(15);
  const [floor, setFloor] = useState(5);
  const [elevator, setElevator] = useState(true);
  const [assembly, setAssembly] = useState(false);

  const plan = PLANS.find((p) => p.months === months) || PLANS[1];
  const monthly = monthlyPayment(price, plan.months, plan.rate);
  const over = overpayment(price, plan.months, plan.rate);
  const d = calcDelivery({ zone, km, floor, elevator, assembly, price });
  const z = ZONES.find((x) => x.value === zone);

  return (
    <section className="calc" aria-labelledby={`${uid}-t`}>
      <h2 className="calc__title" id={`${uid}-t`}>Рассрочка и доставка</h2>
      <div className="tabs" role="tablist" aria-label="Калькулятор">
        <button role="tab" type="button" id={`${uid}-tab1`} aria-selected={tab === 'installment'} aria-controls={`${uid}-p1`} className={`tabs__tab ${tab === 'installment' ? 'is-active' : ''}`} onClick={() => setTab('installment')}>Рассрочка</button>
        <button role="tab" type="button" id={`${uid}-tab2`} aria-selected={tab === 'delivery'} aria-controls={`${uid}-p2`} className={`tabs__tab ${tab === 'delivery' ? 'is-active' : ''}`} onClick={() => setTab('delivery')}>Доставка и сборка</button>
      </div>

      {tab === 'installment' ? (
        <div role="tabpanel" id={`${uid}-p1`} aria-labelledby={`${uid}-tab1`} className="calc__panel">
          <div className="chips" role="group" aria-label="Срок рассрочки">
            {PLANS.map((p) => <button key={p.months} type="button" className={`chip ${p.months === months ? 'is-active' : ''}`} aria-pressed={p.months === months} onClick={() => setMonths(p.months)}>{p.months} мес</button>)}
          </div>
          <p className="calc__big" aria-live="polite">{formatPrice(monthly)} <span>в месяц</span></p>
          <p className="muted">{plan.label}. {over > 0 ? `Переплата: ${formatPrice(over)}.` : 'Без переплаты.'} Расчёт предварительный.</p>
        </div>
      ) : (
        <div role="tabpanel" id={`${uid}-p2`} aria-labelledby={`${uid}-tab2`} className="calc__panel">
          <div className="calc__grid">
            <div className="form-field">
              <label className="form-field__label" htmlFor={`${uid}-zone`}>Куда доставить</label>
              <select id={`${uid}-zone`} className="form-field__select" value={zone} onChange={(e) => setZone(e.target.value)}>{ZONES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
            </div>
            {z.perKm > 0 && (
              <div className="form-field">
                <label className="form-field__label" htmlFor={`${uid}-km`}>Км от МКАД</label>
                <input id={`${uid}-km`} className="form-field__input" type="number" min="0" max="200" value={km} onChange={(e) => setKm(Math.max(0, Math.min(200, Number(e.target.value) || 0)))} />
              </div>
            )}
            <div className="form-field">
              <label className="form-field__label" htmlFor={`${uid}-floor`}>Этаж</label>
              <input id={`${uid}-floor`} className="form-field__input" type="number" min="1" max="40" value={floor} onChange={(e) => setFloor(Math.max(1, Math.min(40, Number(e.target.value) || 1)))} />
            </div>
          </div>
          <label className="check"><input type="checkbox" checked={elevator} onChange={(e) => setElevator(e.target.checked)} /> Есть грузовой лифт</label>
          <label className="check"><input type="checkbox" checked={assembly} onChange={(e) => setAssembly(e.target.checked)} /> Нужна сборка мастером</label>
          <dl className="totals" aria-live="polite">
            <div><dt>Доставка</dt><dd>{formatPrice(d.delivery)}</dd></div>
            <div><dt>Подъём на этаж</dt><dd>{d.lift ? formatPrice(d.lift) : '—'}</dd></div>
            <div><dt>Сборка</dt><dd>{d.assemble ? formatPrice(d.assemble) : '—'}</dd></div>
            <div className="totals__total"><dt>Итого за услуги</dt><dd>{formatPrice(d.total)}</dd></div>
          </dl>
          <p className="muted">Доставка бесплатна при заказе от 50 000 ₽ (подъём и сборка оплачиваются отдельно).</p>
        </div>
      )}
    </section>
  );
}
