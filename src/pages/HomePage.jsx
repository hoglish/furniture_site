import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ColorSwatches from '../components/ColorSwatches.jsx';
import ErrorState from '../components/ErrorState.jsx';
import FurnitureArt from '../components/FurnitureArt.jsx';
import Icon from '../components/Icon.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Rating from '../components/Rating.jsx';
import Reveal from '../components/Reveal.jsx';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { getReviews } from '../api/productsApi.js';
import { useStore } from '../context/StoreContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useCountUp } from '../hooks/useCountUp.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { FAQ } from '../data/site.js';
import { formatDate } from '../utils/format.js';
import { sortProducts } from '../utils/productUtils.js';

const HERO_COLORS = [
  { name: 'Шалфей', hex: '#8FA58B' }, { name: 'Терракота', hex: '#B9674A' }, { name: 'Океан', hex: '#3F6B82' },
  { name: 'Песок', hex: '#D2BFA0' }, { name: 'Графит', hex: '#4A4F55' },
];

const ADVANTAGES = [
  { icon: 'truck', title: 'Доставка от 3 дней', text: 'Бесплатно от 50 000 ₽, заносим и снимаем упаковку.' },
  { icon: 'shield', title: 'Гарантия до 5 лет', text: 'На каркас и механизмы. Возврат в течение 14 дней.' },
  { icon: 'tag', title: 'Рассрочка 0%', text: 'На 6 и 12 месяцев без переплаты и первого взноса.' },
  { icon: 'ruler', title: 'Бесплатный замер', text: 'Мастер приедет, замерит и поможет с расстановкой.' },
];

function Stat({ value, suffix = '', label }) {
  const [ref, n] = useCountUp(value);
  return <div className="stat" ref={ref}><strong>{n.toLocaleString('ru-RU')}{suffix}</strong><span>{label}</span></div>;
}

export default function HomePage() {
  usePageMeta('', 'Интернет-магазин мебели: диваны, кресла, столы, шкафы и кровати. Конфигуратор, планировщик комнаты, рассрочка 0%.');
  const { products, categories, catalogLoading, catalogError, reloadCatalog, setQuizOpen, recent } = useStore();
  const [hero, setHero] = useState(HERO_COLORS[0]);
  const reviews = useAsync(getReviews, []);

  const popular = useMemo(() => sortProducts(products, 'popular').slice(0, 4), [products]);
  const seen = useMemo(() => recent.map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 4), [recent, products]);
  const latest = useMemo(() => [...(reviews.data || [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3), [reviews.data]);

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__text">
            <p className="eyebrow">Мебель для дома · с 2014 года</p>
            <h1>Мебель, в которой хочется жить</h1>
            <p className="lead">Диваны, кресла, столы и системы хранения из натуральных материалов. Соберите свою модель в конфигураторе или расставьте мебель в планировщике комнаты.</p>
            <div className="hero__cta">
              <Link className="button button--lg" to="/catalog">Смотреть каталог <Icon name="arrow-right" /></Link>
              <button type="button" className="button button--secondary button--lg" onClick={() => setQuizOpen(true)}><Icon name="sparkle" /> Подбор за минуту</button>
            </div>
          </div>
          <div className="hero__demo" style={{ '--tone': hero.hex }}>
            <FurnitureArt type="sofa" color={hero.hex} title={`Диван «Фьорд», цвет: ${hero.name}`} className="hero__art" />
            <div className="hero__demo-foot">
              <div>
                <strong>Диван «Фьорд»</strong>
                <span className="muted"> · {hero.name}</span>
              </div>
              <ColorSwatches colors={HERO_COLORS} value={hero.hex} onChange={(hex) => setHero(HERO_COLORS.find((c) => c.hex === hex))} label="Цвет обивки дивана" />
              <Link className="link-arrow" to="/catalog/1">Подробнее <Icon name="arrow-right" /></Link>
            </div>
          </div>
        </div>
      </section>

      <Reveal as="section" className="container section" aria-labelledby="adv-title">
        <h2 id="adv-title" className="visually-hidden">Преимущества</h2>
        <div className="adv-grid">
          {ADVANTAGES.map((a) => (
            <div className="adv" key={a.title}>
              <span className="adv__icon"><Icon name={a.icon} /></span>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="container section" aria-labelledby="cat-title">
        <div className="section__head"><h2 id="cat-title">Категории</h2><Link className="link-arrow" to="/catalog">Весь каталог <Icon name="arrow-right" /></Link></div>
        {catalogLoading ? <GridSkeleton count={3} /> : (
          <div className="cat-grid">
            {categories.map((c) => {
              const sample = products.find((p) => p.category === c.slug);
              return (
                <Link className="cat-tile" to={`/category/${c.slug}`} key={c.slug} style={{ '--tone': sample?.colors[0].hex }}>
                  {sample && <FurnitureArt type={sample.type} color={sample.colors[0].hex} />}
                  <span className="cat-tile__label"><strong>{c.label}</strong><small>{c.hint}</small></span>
                </Link>
              );
            })}
          </div>
        )}
      </Reveal>

      <Reveal as="section" className="container section" aria-labelledby="pop-title">
        <div className="section__head"><h2 id="pop-title">Популярное</h2><Link className="link-arrow" to="/catalog">Все товары <Icon name="arrow-right" /></Link></div>
        {catalogLoading && <GridSkeleton count={4} />}
        {catalogError && <ErrorState message={catalogError.message} onRetry={reloadCatalog} />}
        {!catalogLoading && !catalogError && <div className="grid grid--4">{popular.map((p) => <ProductCard key={p.id} product={p} compact />)}</div>}
      </Reveal>

      <Reveal as="section" className="container section" aria-labelledby="tools-title">
        <h2 id="tools-title">Сделайте мебель под себя</h2>
        <div className="teasers">
          <Link to="/configurator" className="teaser">
            <span className="nav__new">new</span>
            <h3>Конфигуратор</h3>
            <p>Размер, материал, цвет и опции — цена и срок изготовления считаются на лету. Сборкой можно поделиться ссылкой.</p>
            <span className="link-arrow">Собрать мебель <Icon name="arrow-right" /></span>
          </Link>
          <Link to="/planner" className="teaser">
            <span className="nav__new">new</span>
            <h3>Планировщик комнаты</h3>
            <p>Задайте размеры комнаты и перетаскивайте мебель в масштабе. Пересечения подсвечиваются красным.</p>
            <span className="link-arrow">Расставить мебель <Icon name="arrow-right" /></span>
          </Link>
        </div>
      </Reveal>

      <section className="stats" aria-label="Магазин в цифрах">
        <div className="container stats__grid">
          <Stat value={12} label="лет на рынке" />
          <Stat value={8400} suffix="+" label="выполненных заказов" />
          <Stat value={5} label="лет гарантии на каркас" />
          <Stat value={98} suffix="%" label="клиентов рекомендуют нас" />
        </div>
      </section>

      {seen.length > 0 && (
        <Reveal as="section" className="container section" aria-labelledby="seen-title">
          <h2 id="seen-title">Вы смотрели</h2>
          <div className="grid grid--4">{seen.map((p) => <ProductCard key={p.id} product={p} compact />)}</div>
        </Reveal>
      )}

      <Reveal as="section" className="container section" aria-labelledby="rev-title">
        <div className="section__head"><h2 id="rev-title">Что говорят покупатели</h2><Link className="link-arrow" to="/reviews">Все отзывы <Icon name="arrow-right" /></Link></div>
        {reviews.error && <ErrorState title="Отзывы не загрузились" message={reviews.error.message} onRetry={reviews.reload} />}
        <div className="reviews-grid">
          {latest.map((r) => (
            <blockquote className="review" key={r.id}>
              <Rating value={r.rating} size="sm" />
              <p>{r.text}</p>
              <footer>{r.name} · <time dateTime={r.date}>{formatDate(r.date)}</time></footer>
            </blockquote>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="container section" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Частые вопросы</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details className="faq__item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </>
  );
}
