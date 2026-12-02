import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Calculators from '../components/Calculators.jsx';
import { CartLine, PromoBox, ShippingProgress, Totals } from '../components/CartParts.jsx';
import { EmptyState } from '../components/ErrorState.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { formatCount } from '../utils/format.js';

export default function CartPage() {
  usePageMeta('Корзина', 'Ваши товары, промокод и расчёт доставки.');
  const { lines, totals, count, clearCart, catalogLoading } = useStore();

  return (
    <div className="container section">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Корзина' }]} />
      <h1>Корзина</h1>
      {catalogLoading && <p className="muted" role="status">Загружаем корзину…</p>}
      {!catalogLoading && lines.length === 0 ? (
        <EmptyState title="В корзине пока пусто" text="Добавьте товары из каталога или соберите мебель в конфигураторе." action={<div className="state__actions"><Link className="button" to="/catalog">В каталог</Link><Link className="button button--secondary" to="/configurator">В конфигуратор</Link></div>} />
      ) : (
        <div className="cart-layout">
          <div>
            <p className="muted">{formatCount(count, ['товар', 'товара', 'товаров'])}</p>
            <ul className="cart-list cart-list--page">{lines.map((l) => <CartLine key={l.key} line={l} />)}</ul>
            <button type="button" className="button button--ghost" onClick={clearCart}>Очистить корзину</button>
          </div>
          <aside className="cart-summary" aria-label="Итоги заказа">
            <ShippingProgress totals={totals} />
            <PromoBox />
            <Totals totals={totals} />
            <Link className="button button--lg" to="/order?from=cart">Оформить заявку</Link>
          </aside>
        </div>
      )}
      {lines.length > 0 && <Calculators price={totals.subtotal - totals.discount} />}
    </div>
  );
}
