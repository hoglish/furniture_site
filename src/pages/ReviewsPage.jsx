import { useMemo, useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import ErrorState from '../components/ErrorState.jsx';
import FormField from '../components/FormField.jsx';
import Icon from '../components/Icon.jsx';
import Rating from '../components/Rating.jsx';
import { getReviews } from '../api/productsApi.js';
import { useStore } from '../context/StoreContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { formatCount, formatDate } from '../utils/format.js';
import { hasErrors, validateReview } from '../utils/formValidation.js';

export default function ReviewsPage() {
  usePageMeta('Отзывы покупателей', 'Отзывы о мебели и сервисе «Дубрава». Оставьте свой отзыв.');
  const { products, toast } = useStore();
  const remote = useAsync(getReviews, []);
  const [mine, setMine] = useLocalStorage('myReviews', []);
  const [filter, setFilter] = useState(0);
  const [form, setForm] = useState({ name: '', rating: 0, text: '', productId: '' });
  const [errors, setErrors] = useState({});

  const all = useMemo(() => [...mine, ...(remote.data || [])].sort((a, b) => b.date.localeCompare(a.date)), [mine, remote.data]);
  const shown = filter ? all.filter((r) => r.rating === filter) : all;
  const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: all.filter((r) => r.rating === n).length }));
  const nameOf = (id) => products.find((p) => p.id === id)?.title;

  const onChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined })); };
  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validateReview(form);
    setErrors(errs);
    if (hasErrors(errs)) return;
    setMine([{ id: `m${Date.now()}`, name: form.name.trim(), productId: form.productId ? Number(form.productId) : null, rating: form.rating, date: new Date().toISOString().slice(0, 10), text: form.text.trim() }, ...mine]);
    setForm({ name: '', rating: 0, text: '', productId: '' });
    toast('Спасибо за отзыв!');
  };

  return (
    <div className="container section">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Отзывы' }]} />
      <h1>Отзывы покупателей</h1>

      {remote.loading && <p className="muted" role="status">Загружаем отзывы…</p>}
      {remote.error && <ErrorState message={remote.error.message} onRetry={remote.reload} />}

      {!remote.loading && !remote.error && (
        <div className="reviews-layout">
          <div>
            <div className="rating-summary">
              <div className="rating-summary__big"><strong>{avg.toFixed(1).replace('.', ',')}</strong><Rating value={avg} /><span className="muted">{formatCount(all.length, ['отзыв', 'отзыва', 'отзывов'])}</span></div>
              <ul className="dist" aria-label="Распределение оценок">
                {dist.map((d) => <li key={d.n}><span>{d.n} <Icon name="star" filled /></span><div className="progress-ship__bar" aria-hidden="true"><i style={{ width: `${all.length ? (d.c / all.length) * 100 : 0}%` }} /></div><span className="muted">{d.c}</span></li>)}
              </ul>
            </div>

            <div className="chips" role="group" aria-label="Фильтр по оценке">
              <button type="button" className={`chip ${filter === 0 ? 'is-active' : ''}`} aria-pressed={filter === 0} onClick={() => setFilter(0)}>Все</button>
              {[5, 4, 3].map((n) => <button key={n} type="button" className={`chip ${filter === n ? 'is-active' : ''}`} aria-pressed={filter === n} onClick={() => setFilter(n)}>{n} ★</button>)}
            </div>

            {shown.length === 0 ? <p className="muted">Нет отзывов с такой оценкой.</p> : (
              <div className="reviews-list">
                {shown.map((r) => (
                  <blockquote className="review" key={r.id}>
                    <Rating value={r.rating} size="sm" />
                    <p>{r.text}</p>
                    <footer>{r.name}{nameOf(r.productId) && <> · {nameOf(r.productId)}</>} · <time dateTime={r.date}>{formatDate(r.date)}</time></footer>
                  </blockquote>
                ))}
              </div>
            )}
          </div>

          <form className="review-form" onSubmit={onSubmit} noValidate>
            <h2 className="h3">Оставить отзыв</h2>
            <FormField label="Ваше имя" name="name" value={form.name} onChange={onChange} error={errors.name} autoComplete="given-name" />
            <FormField as="select" label="Товар (необязательно)" name="productId" value={form.productId} onChange={onChange}>
              <option value="">Магазин в целом</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </FormField>
            <fieldset className={`stars-input ${errors.rating ? 'has-error' : ''}`}>
              <legend className="form-field__label">Оценка</legend>
              <div className="stars-input__row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" className={`icon-btn ${form.rating >= n ? 'is-active' : ''}`} aria-pressed={form.rating === n} aria-label={`${n} из 5`} onClick={() => { setForm((f) => ({ ...f, rating: n })); setErrors((er) => ({ ...er, rating: undefined })); }}><Icon name="star" filled={form.rating >= n} /></button>
                ))}
              </div>
              {errors.rating && <p className="form-field__error">{errors.rating}</p>}
            </fieldset>
            <FormField as="textarea" label="Отзыв" name="text" rows={5} value={form.text} onChange={onChange} error={errors.text} />
            <button className="button" type="submit">Опубликовать</button>
            <p className="muted">Отзыв сохранится только в вашем браузере.</p>
          </form>
        </div>
      )}
    </div>
  );
}
