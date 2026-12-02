import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Icon from '../components/Icon.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { formatCount, shade } from '../utils/format.js';
import { GRID, clampToRoom, findCollisions, findFreeSpot, fitsInRoom, footprint, roomStats, snap } from '../utils/plannerUtils.js';

const MIN_M = 2;
const MAX_M = 10;
const PAD = 25;

function RoomInput({ id, label, valueCm, onCommit }) {
  const [text, setText] = useState(String(valueCm / 100).replace('.', ','));
  useEffect(() => { setText(String(valueCm / 100).replace('.', ',')); }, [valueCm]);
  const n = Number(text.replace(',', '.'));
  const valid = Number.isFinite(n) && n >= MIN_M && n <= MAX_M;
  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={id}>{label}, м</label>
      <input id={id} className="form-field__input" inputMode="decimal" value={text} aria-invalid={!valid} aria-describedby={`${id}-h`}
        onChange={(e) => { setText(e.target.value); const v = Number(e.target.value.replace(',', '.')); if (Number.isFinite(v) && v >= MIN_M && v <= MAX_M) onCommit(Math.round(v * 100)); }} />
      <small id={`${id}-h`} className={valid ? 'form-field__hint' : 'form-field__error'}>{valid ? `От ${MIN_M} до ${MAX_M} м` : `Введите число от ${MIN_M} до ${MAX_M}`}</small>
    </div>
  );
}

/** Особенная функция №2: планировщик комнаты — мебель в масштабе, перетаскивание, поворот, проверка пересечений. */
export default function PlannerPage() {
  usePageMeta('Планировщик комнаты', 'Расставьте мебель в масштабе: задайте размеры комнаты, перетаскивайте предметы и проверьте, всё ли помещается.');
  const { products, addToCart, toast } = useStore();
  const [params, setParams] = useSearchParams();
  const [room, setRoom] = useLocalStorage('room', { w: 450, d: 350 });
  const [items, setItems] = useLocalStorage('plan', []);
  const [selected, setSelected] = useState(null);
  const svgRef = useRef(null);
  const drag = useRef(null);
  const added = useRef(false);

  const collisions = useMemo(() => findCollisions(items), [items]);
  const stats = useMemo(() => roomStats(items, room), [items, room]);

  const addItem = (p) => {
    const base = { uid: `${p.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, productId: p.id, title: p.title, type: p.type, color: p.colors[0].hex, w: p.dims.w, d: p.dims.d, rot: 0, x: 0, y: 0 };
    if (!fitsInRoom(base, room) && !fitsInRoom({ ...base, rot: 90 }, room)) { toast(`«${p.title}» не помещается в комнату такого размера`); return; }
    const rot = fitsInRoom(base, room) ? 0 : 90;
    const item = { ...base, rot };
    const spot = findFreeSpot(item, items, room);
    setItems((its) => [...its, { ...item, ...spot }]);
    setSelected(item.uid);
  };

  // /planner?add=ID — «Примерить в комнате» со страницы товара
  useEffect(() => {
    const id = params.get('add');
    if (!id || added.current || products.length === 0) return;
    added.current = true;
    const p = products.find((x) => String(x.id) === id);
    if (p) addItem(p);
    const next = new URLSearchParams(params); next.delete('add'); setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, params]);

  const changeRoom = (patch) => {
    const next = { ...room, ...patch };
    setRoom(next);
    setItems((its) => its.map((it) => clampToRoom(it, next)));
  };

  const update = (uid, patch) => setItems((its) => its.map((it) => (it.uid === uid ? clampToRoom({ ...it, ...patch }, room) : it)));
  const rotate = (uid) => setItems((its) => its.map((it) => (it.uid === uid ? clampToRoom({ ...it, rot: it.rot === 90 ? 0 : 90 }, room) : it)));
  const remove = (uid) => { setItems((its) => its.filter((it) => it.uid !== uid)); if (selected === uid) setSelected(null); };

  const toSvg = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const onDown = (e, it) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toSvg(e);
    drag.current = { uid: it.uid, dx: p.x - it.x, dy: p.y - it.y };
    setSelected(it.uid);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = toSvg(e);
    update(d.uid, { x: snap(p.x - d.dx), y: snap(p.y - d.dy) });
  };
  const onUp = () => { drag.current = null; };
  const onKey = (e, it) => {
    const step = e.shiftKey ? 50 : GRID;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) { e.preventDefault(); update(it.uid, { x: it.x + moves[e.key][0], y: it.y + moves[e.key][1] }); }
    else if (e.key.toLowerCase() === 'r') { e.preventDefault(); rotate(it.uid); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(it.uid); }
  };

  const addAllToCart = () => {
    const counts = new Map();
    items.forEach((it) => counts.set(it.productId, (counts.get(it.productId) || 0) + 1));
    counts.forEach((qty, id) => addToCart(id, { qty }));
  };

  const fs = Math.max(11, Math.min(20, room.w / 32));

  return (
    <div className="container section">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Планировщик комнаты' }]} />
      <h1>Планировщик комнаты</h1>
      <p className="lead">Перетащите мебель по плану (или выберите предмет и двигайте стрелками, <kbd>R</kbd> — повернуть, <kbd>Del</kbd> — удалить). Размеры предметов — реальные.</p>

      <div className="planner">
        <div className="planner__stage">
          <svg ref={svgRef} className="plan" viewBox={`${-PAD} ${-PAD} ${room.w + PAD * 2} ${room.d + PAD * 2}`} role="group" aria-label={`План комнаты ${room.w / 100} на ${room.d / 100} метра`}>
            <defs>
              <pattern id="plan-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="var(--line)" strokeWidth="1" /></pattern>
            </defs>
            <rect x="0" y="0" width={room.w} height={room.d} fill="var(--surface)" />
            <rect x="0" y="0" width={room.w} height={room.d} fill="url(#plan-grid)" />
            <rect x="0" y="0" width={room.w} height={room.d} fill="none" stroke="var(--text)" strokeWidth="6" />
            <text x={room.w / 2} y={-8} textAnchor="middle" fontSize={fs} fill="var(--muted)">{room.w / 100} м</text>
            <text x={-8} y={room.d / 2} textAnchor="middle" fontSize={fs} fill="var(--muted)" transform={`rotate(-90 -8 ${room.d / 2})`}>{room.d / 100} м</text>
            {items.map((it) => {
              const f = footprint(it);
              const bad = collisions.has(it.uid);
              const sel = selected === it.uid;
              return (
                <g key={it.uid} className={`plan__item ${bad ? 'is-bad' : ''} ${sel ? 'is-selected' : ''}`} tabIndex={0} role="button"
                  aria-label={`${it.title}, ${it.w}×${it.d} см${bad ? ', пересекается с другим предметом' : ''}. Стрелки — двигать, R — повернуть, Delete — удалить`}
                  onPointerDown={(e) => onDown(e, it)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
                  onFocus={() => setSelected(it.uid)} onKeyDown={(e) => onKey(e, it)}>
                  <rect x={it.x} y={it.y} width={f.w} height={f.d} rx="6" fill={it.color} fillOpacity=".9" stroke={bad ? 'var(--danger)' : shade(it.color, -0.35)} strokeWidth={bad || sel ? 5 : 2} />
                  <rect x={it.x + 6} y={it.y + 6} width={Math.max(0, f.w - 12)} height={Math.max(0, f.d - 12)} rx="4" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
                  <text x={it.x + f.w / 2} y={it.y + f.d / 2} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fill={parseInt(it.color.slice(1), 16) > 0x909090 ? '#1b2a22' : '#fff'} pointerEvents="none">{it.title.replace(/[«»]/g, '')}</text>
                </g>
              );
            })}
          </svg>
          {items.length === 0 && <p className="planner__hint">Добавьте мебель из списка справа</p>}
        </div>

        <div className="planner__side">
          <div className="planner__room">
            <RoomInput id="room-w" label="Ширина" valueCm={room.w} onCommit={(w) => changeRoom({ w })} />
            <RoomInput id="room-d" label="Длина" valueCm={room.d} onCommit={(d) => changeRoom({ d })} />
          </div>

          <div className="planner__stats" role="status" aria-live="polite">
            <p>Площадь: <strong>{stats.area.toFixed(1).replace('.', ',')} м²</strong>, занято мебелью: <strong>{stats.percent}%</strong></p>
            <div className="progress-ship__bar" aria-hidden="true"><i style={{ width: `${stats.percent}%` }} /></div>
            <p className={collisions.size ? 'is-bad-text' : 'is-ok-text'}>{collisions.size ? `Пересекаются: ${formatCount(collisions.size, ['предмет', 'предмета', 'предметов'])}` : items.length ? 'Всё размещено без пересечений' : 'Комната пуста'}</p>
          </div>

          {items.length > 0 && (
            <>
              <h2 className="h3">На плане</h2>
              <ul className="plan-list">
                {items.map((it) => (
                  <li key={it.uid} className={selected === it.uid ? 'is-selected' : ''}>
                    <button type="button" className="plan-list__name" onClick={() => setSelected(it.uid)}>{it.title}<small>{it.w}×{it.d} см</small></button>
                    <button type="button" className="icon-btn icon-btn--sm" onClick={() => rotate(it.uid)} aria-label={`Повернуть «${it.title}»`}><Icon name="rotate" /></button>
                    <button type="button" className="icon-btn icon-btn--sm" onClick={() => remove(it.uid)} aria-label={`Убрать «${it.title}» с плана`}><Icon name="trash" /></button>
                  </li>
                ))}
              </ul>
              <div className="planner__buttons">
                <button type="button" className="button" onClick={addAllToCart}><Icon name="cart" /> Всё в корзину</button>
                <button type="button" className="button button--ghost" onClick={() => { setItems([]); setSelected(null); }}>Очистить</button>
              </div>
            </>
          )}

          <h2 className="h3">Добавить мебель</h2>
          <ul className="plan-catalog">
            {products.map((p) => (
              <li key={p.id}>
                <span>{p.title}<small>{p.dims.w}×{p.dims.d} см</small></span>
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => addItem(p)} aria-label={`Добавить «${p.title}» на план`}><Icon name="plus" /></button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
