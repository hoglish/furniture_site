import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Calculators from '../components/Calculators.jsx';
import ColorSwatches from '../components/ColorSwatches.jsx';
import ErrorState from '../components/ErrorState.jsx';
import FurnitureArt from '../components/FurnitureArt.jsx';
import Icon from '../components/Icon.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Rating from '../components/Rating.jsx';
import { PageSkeleton } from '../components/Skeleton.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { getProductById, getReviews } from '../api/productsApi.js';
import { useStore } from '../context/StoreContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { formatDate, formatPrice } from '../utils/format.js';
import { discountPercent, findCategory } from '../utils/productUtils.js';

export default function ProductPage() {
  const { productId } = useParams();
  const { data: product, loading, error, reload } = useAsync(() => getProductById(productId), [productId]);

  if (loading) return <PageSkeleton />;
  if (error?.status === 404) {
    return (
      <div className="container section">
        <ErrorState title="Товар не найден" message={`Товара с номером «${productId}» нет в каталоге. Возможно, он снят с продажи.`} backTo={{ to: '/catalog', label: 'Вернуться в каталог' }} />
      </div>
    );
  }
  if (error) return <div className="container section"><ErrorState message={error.message} onRetry={reload} backTo={{ to: '/catalog', label: 'В каталог' }} /></div>;
  if (!product) return <NotFoundPage />;
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product: p }) {
  const { addToCart, toggleFav, isFav, toggleCompare, inCompare, products, categories, pushRecent, recent, toast } = useStore();
  const [color, setColor] = useState(p.colors[0].hex);
  const [qty, setQty] = useState(1);
  const reviews = useAsync(getReviews, []);
  const category = findCategory(categories, p.category);
  const discount = discountPercent(p);
  const fav = isFav(p.id);
  const cmp = inCompare(p.id);
  const colorName = p.colors.find((c) => c.hex === color)?.name;

  usePageMeta(p.title, p.short);
  useEffect(() => { pushRecent(p.id); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [p.id]);

  const productReviews = useMemo(() => (reviews.data || []).filter((r) => r.productId === p.id), [reviews.data, p.id]);
  const related = useMemo(() => products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3), [products, p]);
  const seen = useMemo(() => recent.filter((id) => id !== p.id).map((id) => products.find((x) => x.id === id)).filter(Boolean).slice(0, 3), [recent, products, p.id]);

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast('Ссылка скопирована'); }
    catch { toast('Не удалось скопировать ссылку'); }
  };

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.title, description: p.description,
    offers: { '@type': 'Offer', priceCurrency: 'RUB', price: p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder' },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviews },
  };

  return (
    <div className="container section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Каталог', to: '/catalog' }, ...(category ? [{ label: category.label, to: `/category/${category.slug}` }] : []), { label: p.title }]} />

      <div className="product-layout">
        <div className="product-gallery" style={{ '--tone': color }}>
          <FurnitureArt type={p.type} color={color} title={`${p.title}, цвет: ${colorName}`} />
          {p.badge && <span className="badge-tag">{p.badge}</span>}
        </div>

        <div className="product-info">
          <h1>{p.title}</h1>
          <Rating value={p.rating} count={p.reviews} />
          <p className="product-price">
            <strong>{formatPrice(p.price)}</strong>
            {p.oldPrice && <><s className="card__old">{formatPrice(p.oldPrice)}</s><span className="badge-inline">−{discount}%</span></>}
          </p>
          <p className={`stock ${p.stock > 0 ? 'stock--in' : 'stock--out'}`}>{p.stock > 0 ? `В наличии: ${p.stock} шт.` : `Под заказ, срок ${p.leadDays} дн.`}</p>
          <p className="lead">{p.description}</p>

          <div className="product-option">
            <span className="form-field__label" id="color-label">Цвет: <strong>{colorName}</strong></span>
            <ColorSwatches colors={p.colors} value={color} onChange={setColor} label="Цвет" />
          </div>

          <div className="product-buy">
            <div className="qty" role="group" aria-label="Количество">
              <button type="button" className="icon-btn icon-btn--sm" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Меньше"><Icon name="minus" /></button>
              <output aria-live="polite">{qty}</output>
              <button type="button" className="icon-btn icon-btn--sm" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Больше"><Icon name="plus" /></button>
            </div>
            <button type="button" className="button button--lg" onClick={(e) => addToCart(p.id, { color, qty, srcEl: e.currentTarget })}><Icon name="cart" /> В корзину</button>
            <Link className="button button--secondary button--lg" to={`/order?product=${p.id}`}>Оставить заявку</Link>
          </div>

          <div className="product-actions">
            <button type="button" className={`button button--ghost ${fav ? 'is-active' : ''}`} onClick={() => toggleFav(p.id)} aria-pressed={fav}><Icon name="heart" filled={fav} /> {fav ? 'В избранном' : 'В избранное'}</button>
            <button type="button" className={`button button--ghost ${cmp ? 'is-active' : ''}`} onClick={() => toggleCompare(p.id)} aria-pressed={cmp}><Icon name="compare" /> {cmp ? 'В сравнении' : 'Сравнить'}</button>
            <Link className="button button--ghost" to={`/planner?add=${p.id}`}><Icon name="ruler" /> Примерить в комнате</Link>
            <button type="button" className="button button--ghost" onClick={share}><Icon name="share" /> Поделиться</button>
          </div>

          <ul className="chips chips--static" aria-label="Особенности">{p.features.map((f) => <li className="chip" key={f}>{f}</li>)}</ul>

          <h2 className="h3">Характеристики</h2>
          <table className="specs">
            <caption className="visually-hidden">Характеристики товара</caption>
            <tbody>
              <tr><th scope="row">Категория</th><td>{category?.label}</td></tr>
              <tr><th scope="row">Размеры (Ш×Г×В)</th><td>{p.dims.w}×{p.dims.d}×{p.dims.h} см</td></tr>
              <tr><th scope="row">Материал</th><td>{p.material}</td></tr>
              <tr><th scope="row">Срок поставки</th><td>{p.leadDays} дн.</td></tr>
              <tr><th scope="row">Гарантия</th><td>{p.warranty >= 12 ? `${p.warranty / 12} г.` : `${p.warranty} мес.`}</td></tr>
              <tr><th scope="row">Сборка</th><td>{p.assembly ? 'Требуется (услуга мастера — от 1 500 ₽)' : 'Не требуется'}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <Calculators price={p.price * qty} />

      <section className="section-sm" aria-labelledby="pr-reviews">
        <h2 id="pr-reviews">Отзывы о товаре</h2>
        {reviews.loading && <p className="muted" role="status">Загружаем отзывы…</p>}
        {reviews.error && <ErrorState title="Отзывы не загрузились" message={reviews.error.message} onRetry={reviews.reload} />}
        {!reviews.loading && !reviews.error && productReviews.length === 0 && <p className="muted">Пока нет отзывов об этом товаре. <Link to="/reviews">Оставьте первый</Link></p>}
        <div className="reviews-grid">
          {productReviews.map((r) => (
            <blockquote className="review" key={r.id}>
              <Rating value={r.rating} size="sm" />
              <p>{r.text}</p>
              <footer>{r.name} · <time dateTime={r.date}>{formatDate(r.date)}</time></footer>
            </blockquote>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-sm" aria-labelledby="pr-related">
          <h2 id="pr-related">Похожие товары</h2>
          <div className="grid grid--3">{related.map((x) => <ProductCard key={x.id} product={x} compact />)}</div>
        </section>
      )}
      {seen.length > 0 && (
        <section className="section-sm" aria-labelledby="pr-seen">
          <h2 id="pr-seen">Вы смотрели</h2>
          <div className="grid grid--3">{seen.map((x) => <ProductCard key={x.id} product={x} compact />)}</div>
        </section>
      )}
    </div>
  );
}
