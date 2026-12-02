import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';

export default function NotFoundPage({ title = 'Страница не найдена', text = 'Возможно, ссылка устарела или в адресе опечатка.' }) {
  usePageMeta('404 — страница не найдена');
  return (
    <div className="container section not-found">
      <p className="not-found__code" aria-hidden="true">404</p>
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      <div className="state__actions">
        <Link className="button" to="/">На главную</Link>
        <Link className="button button--secondary" to="/catalog">В каталог</Link>
      </div>
    </div>
  );
}
