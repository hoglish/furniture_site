import Modal from './Modal.jsx';
import FurnitureArt from './FurnitureArt.jsx';
import Icon from './Icon.jsx';
import { EmptyState } from './ErrorState.jsx';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../utils/format.js';

const ROWS = [
  ['Цена', (p) => formatPrice(p.price)],
  ['Размеры (Ш×Г×В), см', (p) => `${p.dims.w}×${p.dims.d}×${p.dims.h}`],
  ['Материал', (p) => p.material],
  ['Рейтинг', (p) => `${p.rating.toFixed(1)} (${p.reviews})`],
  ['Наличие', (p) => (p.stock > 0 ? `В наличии, ${p.stock} шт.` : 'Под заказ')],
  ['Срок поставки', (p) => `${p.leadDays} дн.`],
  ['Гарантия', (p) => (p.warranty >= 12 ? `${p.warranty / 12} г.` : `${p.warranty} мес.`)],
  ['Сборка', (p) => (p.assembly ? 'Требуется' : 'Не нужна')],
];

export default function CompareModal() {
  const { compareOpen, setCompareOpen, compare, setCompare, toggleCompare, products, addToCart } = useStore();
  const list = compare.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const close = () => setCompareOpen(false);

  return (
    <Modal open={compareOpen} onClose={close} title="Сравнение товаров" titleId="compare-title" className="modal--wide">
      {list.length < 1 ? (
        <EmptyState title="Нечего сравнивать" text="Нажмите значок сравнения на карточках — можно выбрать до трёх товаров." action={<Link className="button" to="/catalog" onClick={close}>В каталог</Link>} />
      ) : (
        <>
          <div className="table-wrap">
            <table className="compare">
              <caption className="visually-hidden">Сравнение выбранных товаров по характеристикам</caption>
              <thead>
                <tr>
                  <td />
                  {list.map((p) => (
                    <th scope="col" key={p.id}>
                      <div className="compare__head" style={{ '--tone': p.colors[0].hex }}><FurnitureArt type={p.type} color={p.colors[0].hex} /></div>
                      <Link to={`/catalog/${p.id}`} onClick={close}>{p.title}</Link>
                      <button type="button" className="button button--ghost button--sm" onClick={() => toggleCompare(p.id)}><Icon name="close" /> Убрать</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, fn]) => (
                  <tr key={label}><th scope="row">{label}</th>{list.map((p) => <td key={p.id}>{fn(p)}</td>)}</tr>
                ))}
                <tr>
                  <th scope="row"><span className="visually-hidden">Действия</span></th>
                  {list.map((p) => <td key={p.id}><button type="button" className="button button--sm" onClick={(e) => addToCart(p.id, { srcEl: e.currentTarget })}><Icon name="cart" /> В корзину</button></td>)}
                </tr>
              </tbody>
            </table>
          </div>
          <button type="button" className="button button--ghost" onClick={() => setCompare([])}>Очистить сравнение</button>
        </>
      )}
    </Modal>
  );
}
