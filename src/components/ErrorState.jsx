import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function ErrorState({ title = 'Не удалось загрузить данные', message, onRetry, backTo }) {
  return (
    <div className="state state--error" role="alert">
      <Icon name="alert" className="state__icon" />
      <h2 className="state__title">{title}</h2>
      {message && <p className="state__text">{message}</p>}
      <div className="state__actions">
        {onRetry && <button type="button" className="button" onClick={onRetry}><Icon name="refresh" /> Повторить</button>}
        {backTo && <Link className="button button--secondary" to={backTo.to}>{backTo.label}</Link>}
      </div>
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="state" role="status">
      <Icon name="search" className="state__icon" />
      <h2 className="state__title">{title}</h2>
      {text && <p className="state__text">{text}</p>}
      {action}
    </div>
  );
}
