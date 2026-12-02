import { Link } from 'react-router-dom';
import Modal from './Modal.jsx';
import Icon from './Icon.jsx';
import FurnitureArt from './FurnitureArt.jsx';
import { CartLine, PromoBox, ShippingProgress, Totals } from './CartParts.jsx';
import { EmptyState } from './ErrorState.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../utils/format.js';

export default function Drawers() {
  const { panel, setPanel, lines, totals, products, favs, toggleFav, addToCart } = useStore();
  const close = () => setPanel(null);
  const favProducts = favs.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  return (
    <>
      <Modal open={panel === 'cart'} onClose={close} title="Корзина" titleId="cart-title" className="modal--drawer">
        {lines.length === 0 ? (
          <EmptyState title="В корзине пока пусто" text="Добавьте товары из каталога или соберите мебель в конфигураторе." action={<Link className="button" to="/catalog" onClick={close}>Перейти в каталог</Link>} />
        ) : (
          <>
            <ShippingProgress totals={totals} />
            <ul className="cart-list">{lines.map((l) => <CartLine key={l.key} line={l} />)}</ul>
            <PromoBox />
            <Totals totals={totals} />
            <div className="drawer__actions">
              <Link className="button" to="/order?from=cart" onClick={close}>Оформить заявку</Link>
              <Link className="button button--secondary" to="/cart" onClick={close}>Открыть корзину</Link>
            </div>
          </>
        )}
      </Modal>

      <Modal open={panel === 'fav'} onClose={close} title="Избранное" titleId="fav-title" className="modal--drawer">
        {favProducts.length === 0 ? (
          <EmptyState title="Здесь пока пусто" text="Нажмите на сердечко у товара, чтобы сохранить его." action={<Link className="button" to="/catalog" onClick={close}>В каталог</Link>} />
        ) : (
          <ul className="cart-list">
            {favProducts.map((p) => (
              <li className="cart-line" key={p.id}>
                <Link to={`/catalog/${p.id}`} onClick={close} className="cart-line__art" style={{ '--tone': p.colors[0].hex }} aria-label={p.title}><FurnitureArt type={p.type} color={p.colors[0].hex} /></Link>
                <div className="cart-line__info">
                  <Link className="cart-line__title" to={`/catalog/${p.id}`} onClick={close}>{p.title}</Link>
                  <span className="cart-line__price">{formatPrice(p.price)}</span>
                  <button type="button" className="button button--secondary button--sm" onClick={(e) => addToCart(p.id, { srcEl: e.currentTarget })}><Icon name="cart" /> В корзину</button>
                </div>
                <div className="cart-line__side">
                  <button type="button" className="icon-btn icon-btn--sm" onClick={() => toggleFav(p.id)} aria-label={`Убрать «${p.title}» из избранного`}><Icon name="trash" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
}
