import ProductCard from './ProductCard.jsx';

export default function ProductList({ products, view = 'grid' }) {
  return (
    <div className={`grid ${view === 'list' ? 'grid--list' : ''}`}>
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
