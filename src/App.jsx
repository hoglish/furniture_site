import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import CartPage from './pages/CartPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import ConfiguratorPage from './pages/ConfiguratorPage.jsx';
import ContactsPage from './pages/ContactsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OrderPage from './pages/OrderPage.jsx';
import PlannerPage from './pages/PlannerPage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import ReviewsPage from './pages/ReviewsPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';

/** Таблица маршрутов (см. README). Всё остальное — страница 404. */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="catalog/:productId" element={<ProductPage />} />
        <Route path="category/:slug" element={<CategoryPage />} />
        <Route path="order" element={<OrderPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="configurator" element={<ConfiguratorPage />} />
        <Route path="planner" element={<PlannerPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="reviews" element={<ReviewsPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
