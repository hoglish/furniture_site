import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Icon from '../components/Icon.jsx';
import Reveal from '../components/Reveal.jsx';
import { SERVICES } from '../data/site.js';
import { usePageMeta } from '../hooks/usePageMeta.js';

const STEPS = [
  ['Заявка', 'Вы оставляете заявку на сайте или звоните нам.'],
  ['Замер и подбор', 'Мастер уточняет размеры, мы предлагаем варианты.'],
  ['Производство или резерв', 'Собираем заказ или резервируем товар со склада.'],
  ['Доставка и сборка', 'Привозим в удобное окно, собираем и убираем упаковку.'],
];

export default function ServicesPage() {
  usePageMeta('Услуги', 'Доставка, сборка, подъём на этаж, замер, ремонт и вывоз старой мебели.');
  return (
    <div className="container section">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Услуги' }]} />
      <h1>Услуги мастерской</h1>
      <p className="lead">Берём на себя всё, что связано с мебелью после покупки — от доставки до вывоза старой.</p>
      <div className="services">
        {SERVICES.map((s) => (
          <Reveal as="article" className="service" key={s.id}>
            <span className="adv__icon"><Icon name={s.icon} /></span>
            <h2 className="h3">{s.title}</h2>
            <p>{s.text}</p>
            <p className="service__price">{s.price}</p>
            <Link className="button button--secondary" to={`/order?topic=service&service=${s.id}`}>Заказать</Link>
          </Reveal>
        ))}
      </div>
      <section className="section-sm" aria-labelledby="steps-title">
        <h2 id="steps-title">Как мы работаем</h2>
        <ol className="steps">{STEPS.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ol>
      </section>
    </div>
  );
}
