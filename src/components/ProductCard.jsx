import { Link } from 'react-router-dom';
import FurnitureArt from './FurnitureArt.jsx';
import Icon from './Icon.jsx';
import Rating from './Rating.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../utils/format.js';
import { discountPercent } from '../utils/productUtils.js';

/** Карточка товара. Данные приходят через props, действия — из StoreContext. */
export default function ProductCard({ product, compact = false }) {
  const { addToCart, toggleFav, isFav, toggleCompare, inCompare } = useStore();
  const p = product;
  const color = p.colors[0].hex;
  const discount = discountPercent(p);
  const fav = isFav(p.id);
  const cmp = inCompare(p.id);
  const inStock = p.stock > 0;

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty('--ry', `${x * 6}deg`);
    e.currentTarget.style.setProperty('--rx', `${-y * 6}deg`);
  };
  const onLeave = (e) => { e.currentTarget.style.setProperty('--ry', '0deg'); e.currentTarget.style.setProperty('--rx', '0deg'); };

  return (
    <article className={`card ${compact ? 'card--compact' : ''}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="card__media" style={{ '--tone': color }}>
        <Link to={`/catalog/${p.id}`} className="card__art-link" aria-label={`${p.title} — подробнее`}>
          <FurnitureArt type={p.type} color={color} />
        </Link>
        {p.badge && <span className="badge-tag">{p.badge}</span>}
        {!p.badge && discount > 0 && <span className="badge-tag">−{discount}%</span>}
        <div className="card__tools">
          <button type="button" className={`icon-btn icon-btn--sm ${fav ? 'is-active' : ''}`} onClick={() => toggleFav(p.id)} aria-pressed={fav} aria-label={fav ? `Убрать «${p.title}» из избранного` : `Добавить «${p.title}» в избранное`}><Icon name="heart" filled={fav} /></button>
          <button type="button" className={`icon-btn icon-btn--sm ${cmp ? 'is-active' : ''}`} onClick={() => toggleCompare(p.id)} aria-pressed={cmp} aria-label={cmp ? `Убрать «${p.title}» из сравнения` : `Добавить «${p.title}» к сравнению`}><Icon name="compare" /></button>
        </div>
      </div>
      <div className="card__body">
        <h3 className="card__title"><Link to={`/catalog/${p.id}`}>{p.title}</Link></h3>
        {!compact && <p className="card__text">{p.short}</p>}
        <Rating value={p.rating} count={p.reviews} size="sm" />
        <p className="card__price">
          <strong>{formatPrice(p.price)}</strong>
          {p.oldPrice && <s className="card__old">{formatPrice(p.oldPrice)}</s>}
        </p>
        <p className={`stock ${inStock ? 'stock--in' : 'stock--out'}`}>{inStock ? (p.stock <= 3 ? `Осталось ${p.stock} шт.` : 'В наличии') : 'Под заказ'}</p>
        <button type="button" className="button card__buy" onClick={(e) => addToCart(p.id, { srcEl: e.currentTarget })} disabled={!inStock}>
          <Icon name="cart" /> В корзину
        </button>
      </div>
    </article>
  );
}
