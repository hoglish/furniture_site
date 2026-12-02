import Icon from './Icon.jsx';
import { SORT_OPTIONS } from '../utils/productUtils.js';
import { formatPrice } from '../utils/format.js';

/** Панель поиска, фильтров и сортировки. Полностью controlled: всё состояние живёт у родителя. */
export default function CatalogControls({ query, onQuery, category, onCategory, categories, hideCategory = false, sort, onSort, inStock, onInStock, maxPrice, priceLimit, onMaxPrice, view, onView, onReset, open, onToggle, resultCount }) {
  return (
    <section className="controls" aria-label="Поиск, фильтры и сортировка">
      <div className="controls__row">
        <div className="search-field">
          <label className="visually-hidden" htmlFor="catalog-q">Поиск по названию</label>
          <Icon name="search" />
          <input id="catalog-q" className="search-field__input" type="search" placeholder="Найти диван, стол, шкаф…" value={query} onChange={(e) => onQuery(e.target.value)} autoComplete="off" />
        </div>
        <div className="controls__sort">
          <label className="visually-hidden" htmlFor="catalog-sort">Сортировка</label>
          <select id="catalog-sort" className="form-field__select" value={sort} onChange={(e) => onSort(e.target.value)}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="view-toggle" role="group" aria-label="Вид каталога">
          <button type="button" className={`icon-btn ${view === 'grid' ? 'is-active' : ''}`} aria-pressed={view === 'grid'} aria-label="Сеткой" onClick={() => onView('grid')}><Icon name="grid" /></button>
          <button type="button" className={`icon-btn ${view === 'list' ? 'is-active' : ''}`} aria-pressed={view === 'list'} aria-label="Списком" onClick={() => onView('list')}><Icon name="list" /></button>
        </div>
        <button type="button" className="button button--secondary controls__filters-btn" aria-expanded={open} aria-controls="filters-panel" onClick={onToggle}><Icon name="filter" /> Фильтры</button>
      </div>

      <div className={`filters ${open ? 'is-open' : ''}`} id="filters-panel">
        {!hideCategory && (
          <fieldset className="filters__group">
            <legend className="filters__legend">Категория</legend>
            <div className="chips">
              <button type="button" className={`chip ${category === 'all' ? 'is-active' : ''}`} aria-pressed={category === 'all'} onClick={() => onCategory('all')}>Все</button>
              {categories.map((c) => (
                <button key={c.slug} type="button" className={`chip ${category === c.slug ? 'is-active' : ''}`} aria-pressed={category === c.slug} onClick={() => onCategory(c.slug)}>{c.label}</button>
              ))}
            </div>
          </fieldset>
        )}
        <div className="filters__group">
          <label className="filters__legend" htmlFor="catalog-price">Цена до: <strong>{formatPrice(maxPrice)}</strong></label>
          <input id="catalog-price" className="range" type="range" min="5000" max={priceLimit} step="1000" value={maxPrice} onChange={(e) => onMaxPrice(Number(e.target.value))} />
        </div>
        <div className="filters__group filters__group--inline">
          <label className="check"><input type="checkbox" checked={inStock} onChange={(e) => onInStock(e.target.checked)} /> Только в наличии</label>
          <button type="button" className="button button--ghost" onClick={onReset}><Icon name="reset" /> Сбросить</button>
        </div>
      </div>
      <p className="controls__count" role="status" aria-live="polite">Найдено: <strong>{resultCount}</strong></p>
    </section>
  );
}
