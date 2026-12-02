import { useParams } from 'react-router-dom';
import CatalogPage from './CatalogPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { PageSkeleton } from '../components/Skeleton.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { findCategory } from '../utils/productUtils.js';

/** /category/:slug — каталог, ограниченный одной категорией. */
export default function CategoryPage() {
  const { slug } = useParams();
  const { categories, catalogLoading, catalogError, reloadCatalog } = useStore();
  if (catalogLoading) return <PageSkeleton />;
  if (catalogError) return <div className="container section"><ErrorState message={catalogError.message} onRetry={reloadCatalog} /></div>;
  if (!findCategory(categories, slug)) return <NotFoundPage title="Такой категории нет" text="Выберите категорию из каталога." />;
  return <CatalogPage key={slug} fixedCategory={slug} />;
}
