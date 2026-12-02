import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import ColorSwatches from '../components/ColorSwatches.jsx';
import FurnitureArt from '../components/FurnitureArt.jsx';
import Icon from '../components/Icon.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { readLS, writeLS } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import {
  COLORS, CONFIG_TYPES, MATERIALS, OPTIONS, calcConfigDays, calcConfigPrice, decodeConfig,
  defaultConfig, describeConfig, encodeConfig, sanitizeConfig,
} from '../utils/configuratorUtils.js';
import { formatPrice } from '../utils/format.js';

function initial() {
  const fromHash = decodeConfig(new URLSearchParams(window.location.hash.slice(1)).get('b'));
  return fromHash || (readLS('lastConfig', null) ? sanitizeConfig(readLS('lastConfig', null)) : defaultConfig('sofa'));
}

/** Особенная функция №1: конфигуратор мебели с живым предпросмотром, ценой, сроком и ссылкой на сборку. */
export default function ConfiguratorPage() {
  usePageMeta('Конфигуратор мебели', 'Соберите диван, стол, шкаф или кровать: размер, материал, цвет и опции. Цена и срок — сразу.');
  const { addCustomToCart, toast } = useStore();
  const [cfg, setCfg] = useState(initial);
  const [saved, setSaved] = useState(() => readLS('builds', []));

  const type = CONFIG_TYPES[cfg.type];
  const price = calcConfigPrice(cfg);
  const days = calcConfigDays(cfg);
  const colorObj = COLORS.find((c) => c.id === cfg.color);
  const stretch = 0.75 + ((cfg.width - type.min) / (type.max - type.min)) * 0.6;

  useEffect(() => {
    writeLS('lastConfig', cfg);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#b=${encodeConfig(cfg)}`);
  }, [cfg]);

  const set = (patch) => setCfg((c) => sanitizeConfig({ ...c, ...patch }));
  const switchType = (t) => setCfg(defaultConfig(t));
  const toggleOpt = (id) => set({ options: cfg.options.includes(id) ? cfg.options.filter((o) => o !== id) : [...cfg.options, id] });

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#b=${encodeConfig(cfg)}`); toast('Ссылка на сборку скопирована'); }
    catch { toast('Не удалось скопировать — скопируйте адрес из строки браузера'); }
  };
  const save = () => {
    const entry = { id: Date.now(), cfg };
    const next = [entry, ...saved.filter((s) => encodeConfig(s.cfg) !== encodeConfig(cfg))].slice(0, 6);
    setSaved(next); writeLS('builds', next); toast('Сборка сохранена');
  };
  const removeSaved = (id) => { const next = saved.filter((s) => s.id !== id); setSaved(next); writeLS('builds', next); };

  return (
    <div className="container section">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Конфигуратор' }]} />
      <h1>Конфигуратор мебели</h1>
      <p className="lead">Выберите тип, задайте ширину и материал — предпросмотр, цена и срок изготовления обновляются сразу.</p>

      <div className="config">
        <div className="config__preview">
          <div className="config__stage" style={{ '--tone': colorObj.hex }}>
            <FurnitureArt type={type.art} color={colorObj.hex} stretch={stretch} title={describeConfig(cfg)} />
          </div>
          <div className="config__summary" aria-live="polite">
            <p className="config__desc">{describeConfig(cfg)}</p>
            <p className="config__price">{formatPrice(price)}</p>
            <p className="muted">Срок изготовления: {days} дн. · Доставка и сборка рассчитываются отдельно</p>
          </div>
          <div className="config__buttons">
            <button type="button" className="button button--lg" onClick={(e) => addCustomToCart(cfg, e.currentTarget)}><Icon name="cart" /> В корзину</button>
            <button type="button" className="button button--secondary" onClick={save}><Icon name="save" /> Сохранить</button>
            <button type="button" className="button button--secondary" onClick={copyLink}><Icon name="share" /> Ссылка</button>
            <Link className="button button--ghost" to="/order?topic=product">Оставить заявку</Link>
          </div>
        </div>

        <div className="config__controls">
          <fieldset className="config__group">
            <legend>Что собираем</legend>
            <div className="chips">
              {Object.entries(CONFIG_TYPES).map(([k, t]) => (
                <button key={k} type="button" className={`chip ${cfg.type === k ? 'is-active' : ''}`} aria-pressed={cfg.type === k} onClick={() => switchType(k)}>{t.label}</button>
              ))}
            </div>
          </fieldset>

          <div className="config__group">
            <label className="config__legend" htmlFor="cfg-width">Ширина: <strong>{cfg.width} см</strong></label>
            <input id="cfg-width" className="range" type="range" min={type.min} max={type.max} step={type.step} value={cfg.width} onChange={(e) => set({ width: Number(e.target.value) })} />
            <div className="range__scale" aria-hidden="true"><span>{type.min}</span><span>{type.max}</span></div>
          </div>

          <fieldset className="config__group">
            <legend>Материал</legend>
            <div className="radio-list">
              {MATERIALS[cfg.type].map((m) => (
                <label className="radio" key={m.id}><input type="radio" name="material" checked={cfg.material === m.id} onChange={() => set({ material: m.id })} /> <span>{m.label}</span>{m.mult !== 1 && <small className="muted"> ×{m.mult}</small>}</label>
              ))}
            </div>
          </fieldset>

          <div className="config__group">
            <span className="config__legend">Цвет: <strong>{colorObj.label}</strong></span>
            <ColorSwatches colors={COLORS.map((c) => ({ name: c.label, hex: c.hex }))} value={colorObj.hex} onChange={(hex) => set({ color: COLORS.find((c) => c.hex === hex).id })} label="Цвет" />
          </div>

          <fieldset className="config__group">
            <legend>Опции</legend>
            {OPTIONS[cfg.type].map((o) => (
              <label className="check" key={o.id}><input type="checkbox" checked={cfg.options.includes(o.id)} onChange={() => toggleOpt(o.id)} /> {o.label} <span className="muted">+{formatPrice(o.price)}</span></label>
            ))}
          </fieldset>
        </div>
      </div>

      {saved.length > 0 && (
        <section className="section-sm" aria-labelledby="saved-title">
          <h2 id="saved-title">Сохранённые сборки</h2>
          <ul className="saved-list">
            {saved.map((s) => (
              <li key={s.id}>
                <span>{describeConfig(s.cfg)} — <strong>{formatPrice(calcConfigPrice(s.cfg))}</strong></span>
                <span>
                  <button type="button" className="button button--secondary button--sm" onClick={() => setCfg(sanitizeConfig(s.cfg))}>Открыть</button>{' '}
                  <button type="button" className="icon-btn icon-btn--sm" onClick={() => removeSaved(s.id)} aria-label="Удалить сборку"><Icon name="trash" /></button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
