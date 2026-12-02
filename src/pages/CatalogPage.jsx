import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import CatalogControls from '../components/CatalogControls.jsx';
import ProductList from '../components/ProductList.jsx';
import Pagination from '../components/Pagination.jsx';
import ErrorState, { EmptyState } from '../components/ErrorState.jsx';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { filterProducts, findCategory, maxProductPrice, paginate, sortProducts } from '../utils/productUtils.js';

const PER_PAGE = 9;

/**
 * Каталог. Состояние поиска/фильтров/сортировки/страницы хранится в URL (?q=&cat=&sort=&page=),
 * поэтому результат можно скопировать ссылкой и работает кнопка «Назад».
 * fixedCategory — для страницы /category/:slug (категория задана маршрутом).
 */
export default function CatalogPage({ fixedCategory = null }) {
  const { products, categories, catalogLoading, catalogError, reloadCatalog } = useStore();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useLocalStorage('catalogView', 'grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const topRef = useRef(null);

  const limit = useMemo(() => Math.max(10000, Math.ceil(maxProductPrice(products) / 1000) * 1000), [products]);
  const q = params.get('q') ?? '';
  const category = fixedCategory || params.get('cat') || 'all';
  const sort = params.get('sort') || 'popular';
  const inStock = params.get('stock') === '1';
  const maxPrice = Number(params.get('max')) || limit;
  const page = Number(params.get('page')) || 1;

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === '' || v === null || v === false || v === undefined) next.delete(k); else next.set(k, String(v));
    });
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };

  // поиск: быстрый локальный ввод + задержка перед записью в URL
  const [qInput, setQInput] = useState(q);
  const qDebounced = useDebounce(qInput, 250);
  useEffect(() => { if (qDebounced !== q) update({ q: qDebounced }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [qDebounced]);

  const categoryObj = fixedCategory ? findCategory(categories, fixedCategory) : null;
  const title = categoryObj ? categoryObj.label : 'Каталог мебели';
  usePageMeta(title, categoryObj ? categoryObj.hint : 'Диваны, кресла, столы, шкафы и кровати. Поиск, фильтры и сортировка.');

  const result = useMemo(() => {
    const filtered = filterProducts(products, { query: q, category, inStockOnly: inStock, maxPrice });
    return paginate(sortProducts(filtered, sort), page, PER_PAGE);
  }, [products, q, category, inStock, maxPrice, sort, page]);

  const reset = () => { setQInput(''); setParams(new URLSearchParams(), { replace: true }); };
  const goPage = (p) => { update({ page: p > 1 ? p : '' }); topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  return (
    <div className="container section" ref={topRef}>
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Каталог', to: fixedCategory ? '/catalog' : undefined }, ...(categoryObj ? [{ label: categoryObj.label }] : [])]} />
      <h1>{title}</h1>
      {categoryObj && <p className="lead">{categoryObj.hint}</p>}

      <CatalogControls
        query={qInput} onQuery={setQInput}
        category={category} onCategory={(c) => update({ cat: c === 'all' ? '' : c })} categories={categories} hideCategory={Boolean(fixedCategory)}
        sort={sort} onSort={(s) => update({ sort: s === 'popular' ? '' : s })}
        inStock={inStock} onInStock={(v) => update({ stock: v ? '1' : '' })}
        maxPrice={Math.min(maxPrice, limit)} priceLimit={limit} onMaxPrice={(v) => update({ max: v >= limit ? '' : v })}
        view={view} onView={setView} onReset={reset}
        open={filtersOpen} onToggle={() => setFiltersOpen((o) => !o)}
        resultCount={catalogLoading ? '…' : result.total}
      />

      {catalogLoading && <GridSkeleton count={6} />}
      {catalogError && <ErrorState message={catalogError.message} onRetry={reloadCatalog} />}
      {!catalogLoading && !catalogError && (result.total === 0
        ? <EmptyState title="Ничего не найдено" text="Попробуйте изменить запрос или сбросить фильтры." action={<button type="button" className="button" onClick={reset}>Сбросить фильтры</button>} />
        : <>
          <ProductList products={result.items} view={view} />
          <Pagination page={result.page} totalPages={result.totalPages} onChange={goPage} />
        </>)}
    </div>
  );
}
