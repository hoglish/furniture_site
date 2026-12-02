import Icon from './Icon.jsx';

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button type="button" className="button button--secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}><Icon name="arrow-left" /> Назад</button>
      <ul className="pagination__list">
        {pages.map((p) => (
          <li key={p}>
            <button type="button" className={`pagination__btn ${p === page ? 'is-active' : ''}`} aria-current={p === page ? 'page' : undefined} aria-label={`Страница ${p}`} onClick={() => onChange(p)}>{p}</button>
          </li>
        ))}
      </ul>
      <button type="button" className="button button--secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Вперёд <Icon name="arrow-right" /></button>
    </nav>
  );
}
