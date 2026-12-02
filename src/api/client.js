// Базовый HTTP-клиент. Если задан VITE_API_URL — ходим на backend, иначе используем статические файлы из public/.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const BASE = import.meta.env.BASE_URL || '/';
export const USE_BACKEND = Boolean(API_URL);

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}) }, ...options });
  } catch {
    throw new ApiError('Нет соединения с сервером. Проверьте интернет и повторите попытку.', 0);
  }
  if (!res.ok) {
    throw new ApiError(res.status === 404 ? 'Не найдено' : `Ошибка сервера (${res.status})`, res.status);
  }
  try {
    return await res.json();
  } catch {
    throw new ApiError('Сервер вернул некорректные данные (JSON).', res.status);
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
