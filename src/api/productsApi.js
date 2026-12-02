// API-слой магазина. Компоненты НЕ знают, откуда данные: из public/products.json или с backend.
// Чтобы подключить backend, достаточно задать VITE_API_URL — страницы менять не нужно.
//
// Контракт backend (то, что ожидает фронтенд):
//   GET  {API}/products        -> { categories: [...], products: [...] }
//   GET  {API}/products/:id    -> { ...product }   (404, если нет товара)
//   GET  {API}/reviews         -> [ ...reviews ]
//   POST {API}/orders          -> { id }           (тело — данные заявки)
import { API_URL, BASE, USE_BACKEND, ApiError, request, sleep } from './client.js';

const LATENCY = USE_BACKEND ? 0 : 350; // имитация сети, чтобы были видны skeleton-загрузчики
let catalogPromise = null;

function loadCatalog() {
  if (!catalogPromise) {
    const url = USE_BACKEND ? `${API_URL}/products` : `${BASE}products.json`;
    catalogPromise = request(url)
      .then(async (data) => {
        await sleep(LATENCY);
        if (!data || !Array.isArray(data.products)) throw new ApiError('Неверный формат каталога', 0);
        return { categories: data.categories || [], products: data.products };
      })
      .catch((e) => {
        catalogPromise = null; // чтобы «Повторить» делало новый запрос
        throw e;
      });
  }
  return catalogPromise;
}

export async function getProducts() {
  return (await loadCatalog()).products;
}

export async function getCategories() {
  return (await loadCatalog()).categories;
}

export async function getProductById(productId) {
  if (USE_BACKEND) {
    return request(`${API_URL}/products/${encodeURIComponent(productId)}`);
  }
  const products = await getProducts();
  const found = products.find((p) => String(p.id) === String(productId));
  if (!found) throw new ApiError('Товар не найден', 404);
  return found;
}

export async function getReviews() {
  const data = await request(USE_BACKEND ? `${API_URL}/reviews` : `${BASE}reviews.json`);
  await sleep(LATENCY);
  return Array.isArray(data) ? data : [];
}

/** Отправка заявки. Без backend — имитация: сохраняем в localStorage и возвращаем номер. */
export async function submitOrder(payload) {
  if (USE_BACKEND) return request(`${API_URL}/orders`, { method: 'POST', body: JSON.stringify(payload) });
  await sleep(900);
  const id = `ДБ-${Date.now().toString().slice(-6)}`;
  try {
    const list = JSON.parse(localStorage.getItem('dubrava:orders') || '[]');
    list.push({ id, createdAt: new Date().toISOString(), ...payload });
    localStorage.setItem('dubrava:orders', JSON.stringify(list.slice(-20)));
  } catch { /* хранилище недоступно — не критично */ }
  return { id };
}

export function resetCatalogCache() {
  catalogPromise = null;
}
