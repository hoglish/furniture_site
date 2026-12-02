export function CardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--art" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--short" />
      <div className="skeleton skeleton--btn" />
    </div>
  );
}

export function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid" role="status" aria-live="polite">
      <span className="visually-hidden">Загружаем товары…</span>
      {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container section" role="status" aria-live="polite">
      <span className="visually-hidden">Загрузка…</span>
      <div className="skeleton skeleton--line" style={{ width: '40%' }} />
      <div className="product-layout">
        <div className="skeleton skeleton--hero" />
        <div>
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--btn" />
        </div>
      </div>
    </div>
  );
}
