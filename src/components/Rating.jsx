import Icon from './Icon.jsx';

export default function Rating({ value, count, size = 'md' }) {
  const full = Math.round(value);
  return (
    <span className={`rating rating--${size}`} role="img" aria-label={`Рейтинг ${value} из 5${count ? `, отзывов: ${count}` : ''}`}>
      <span className="rating__stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" filled={i <= full} className={i <= full ? 'is-on' : ''} />)}
      </span>
      <span className="rating__value" aria-hidden="true">{value.toFixed(1)}</span>
      {count != null && <span className="rating__count" aria-hidden="true">({count})</span>}
    </span>
  );
}
