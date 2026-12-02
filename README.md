# КР №5. SPA интернет-магазина мебели «Дубрава» на React

## Студент
ФИО: Харитонов Владислав 
Группа: Эфбо-14-25

## Выбранный вариант
**React** (React 18 + Vite + React Router 6). Рекомендуемое имя репозитория: `kr5-react-shop`.

Опубликованная версия: _(вставьте ссылку на GitHub Pages / Vercel / Netlify)_

## Описание проекта
Учебное SPA-приложение интернет-магазина мебели, разработанное в рамках дисциплины «Фронтенд и бэкенд разработка». Проект продолжает предметную область КР №1–№4 (интернет-магазин) и переводит её в компонентную архитектуру. Устройство сайта (шапка, подвал, корзина, избранное, сравнение, быстрый поиск, тема, чат, PWA, доступность) перенесено с исходного сайта «Тактиль», тема и дизайн — новые. Контакты (телефон, e-mail, адрес, режим работы) взяты с исходного сайта.

## Запуск проекта
```bash
npm install
npm run dev        # http://localhost:5173/
npm test           # 12 unit-тестов логики (node:test, без зависимостей)
npm run build && npm run preview   # production-сборка, http://localhost:4173/
```

## Основные возможности
- каталог товаров (16 позиций, 6 категорий), карточки, вид «сетка/список»;
- поиск по названию, фильтрация (категория, цена, наличие), сортировка (популярность, цена, название, рейтинг), пагинация — состояние хранится в URL;
- страница товара по параметру маршрута `/catalog/:productId`, «Товар не найден» для несуществующего id;
- форма заявки: controlled-поля, валидация, маска телефона, черновик в localStorage, имитация отправки;
- маршрутизация и страница 404;
- API-слой и подготовка к backend (`VITE_API_URL`);
- загрузка, ошибки, повтор, skeleton-загрузчики;
- адаптив от 320 px, светлая и тёмная темы.

## Маршруты
| Маршрут | Компонент | Назначение |
|---|---|---|
| `/` | HomePage | главная |
| `/catalog` | CatalogPage | каталог, поиск, фильтры, сортировка |
| `/catalog/:productId` | ProductPage | страница товара (`/catalog/1` — есть, `/catalog/999` — «Товар не найден») |
| `/category/:slug` | CategoryPage | каталог одной категории |
| `/order` | OrderPage | форма заявки (`?product=ID`, `?from=cart`, `?topic=`, `?service=`) |
| `/cart` | CartPage | корзина |
| `/configurator` | ConfiguratorPage | конфигуратор мебели |
| `/planner` | PlannerPage | планировщик комнаты |
| `/services`, `/reviews`, `/contacts`, `/privacy` | ServicesPage, ReviewsPage, ContactsPage, PrivacyPage | служебные страницы |
| `*` | NotFoundPage | страница 404 |

## Структура проекта
```
kr5-react-shop/
├── public/            products.json, reviews.json, sw.js, manifest, иконки, robots.txt
├── src/
│   ├── api/           client.js (fetch, ApiError), productsApi.js (getProducts, getProductById, getReviews, submitOrder)
│   ├── components/    Header, Footer, Layout, ProductCard, ProductList, CatalogControls, FormField, Pagination,
│   │                  Modal, Drawers, CompareModal, CommandPalette, QuizModal, ChatWidget, Calculators,
│   │                  FurnitureArt (SVG-мебель), Skeleton, ErrorState, Rating, Extras (тосты, «наверх», cookie)…
│   ├── context/       StoreContext.jsx — глобальное состояние (каталог, корзина, избранное, тема…)
│   ├── data/          site.js — контакты, навигация, услуги, FAQ
│   ├── hooks/         useAsync, useLocalStorage, useDebounce, usePageMeta, useReveal, useCountUp
│   ├── pages/         страницы (см. таблицу маршрутов)
│   ├── utils/         formValidation, productUtils, cartUtils, installment, configuratorUtils,
│   │                  plannerUtils, recommend, chatBot, format (чистые функции — покрыты тестами)
│   ├── App.jsx        таблица маршрутов
│   ├── App.css, index.css   стили (токены, светлая/тёмная тема)
│   └── main.jsx
├── tests/utils.test.js
├── scripts/           contrast.mjs (контраст WCAG), audit.mjs (автоаудит маршрутов)
├── docs/              AUDIT.md (аудит), DEFENSE.md (ответы для защиты)
└── README.md
```

## Описание компонентов
- **Layout** — каркас: skip-ссылка, Header, `<main>`, Footer и все всплывающие элементы.
- **Header / Footer** — как на исходном сайте: логотип, навигация с пометками `new`, поиск, избранное, сравнение, корзина, тема, бургер; в подвале — подписка, разделы, «Покупателям», контакты, ссылка на конфиденциальность.
- **ProductCard / ProductList** — карточка (props `product`, `compact`) и список карточек; `key` = `product.id`.
- **CatalogControls** — controlled-панель поиска, фильтров, сортировки (всё состояние у родителя).
- **FormField** — универсальное поле: label, hint, ошибка, `aria-invalid`, `aria-describedby`.
- **Modal** — обёртка над `<dialog>` (фокус-ловушка и Esc из коробки); на ней построены корзина, избранное, сравнение, поиск, квиз.
- **FurnitureArt** — SVG-иллюстрации 16 типов мебели с перекраской через props.

## Описание данных
`public/products.json` — `{ categories, products }`. Товар: `id, title, category, type, price, oldPrice, badge, rating, reviews, stock, short, description, dims{w,d,h}, material, colors[], rooms[], styles[], features[], leadDays, assembly, warranty`. Отзывы — `public/reviews.json`. Данные отделены от компонентов и заменяемы backend-ответом.

## Поиск, фильтрация и сортировка
`src/utils/productUtils.js`: `filterProducts` (поиск без учёта регистра и «ё/е» по названию, описанию и материалу + категория, наличие, максимальная цена) → `sortProducts` → `paginate` (9 на страницу). Состояние лежит в URL (`?q=&cat=&sort=&stock=&max=&page=`): ссылкой можно поделиться, работает «Назад». Ввод в поиск откладывается на 250 мс (`useDebounce`). Пустой результат показывает EmptyState с кнопкой сброса.

## Форма заявки
`OrderPage` + `FormField`. Поля: имя, e-mail, телефон (маска `+7 (900) 000-00-00`), дата связи, тема, комментарий (≤500), согласие. Валидация — `utils/formValidation.js`: по `blur`, при вводе (после первой ошибки) и при отправке; сводка ошибок со ссылками на поля (`role="alert"`), без `alert()`. Черновик автоматически сохраняется в localStorage и очищается после отправки или кнопкой. «Отправка» — `submitOrder()` с имитацией задержки, состояния `sending / done / fail`, номер заявки, конфетти.

## API/mock-слой и подготовка к backend
`src/api/productsApi.js` — единственное место, где происходит загрузка: `getProducts()`, `getCategories()`, `getProductById(id)`, `getReviews()`, `submitOrder(payload)`. Без настроек читается `public/products.json`; если задать `VITE_API_URL` (см. `.env.example`), те же функции пойдут на backend:
`GET /products`, `GET /products/:id`, `GET /reviews`, `POST /orders`. Ошибки приводятся к `ApiError` (сеть, 404, 5xx, неверный JSON); страницы показывают `loading`, `error` и кнопку «Повторить» (`useAsync().reload`). Задержка 350 мс имитирует сеть, чтобы были видны skeleton-загрузчики.

## Самостоятельные доработки (10 особенных функций)
| № | Функция | Где | Что проверяет |
|---|---|---|---|
| 1 | **Конфигуратор мебели**: тип, ширина, материал, цвет, опции; живой SVG-предпросмотр, цена и срок, сохранённые сборки, ссылка `#b=…`, добавление в корзину | `/configurator`, `utils/configuratorUtils.js` | состояние, вычисления, localStorage, URL |
| 2 | **Планировщик комнаты**: план в масштабе, перетаскивание (pointer events), поворот, привязка к сетке 5 см, подсветка пересечений, управление с клавиатуры | `/planner`, `utils/plannerUtils.js` | SVG, события, геометрия |
| 3 | **Подбор за минуту** — квиз из 3 вопросов и балльная рекомендация | `QuizModal`, `utils/recommend.js` | логика, компоненты |
| 4 | **Быстрый поиск Ctrl+K / «/»**: товары, страницы, действия, управление стрелками (ARIA combobox) | `CommandPalette` | горячие клавиши, a11y |
| 5 | **Сравнение до 3 товаров** (таблица с `caption` и `th scope`) | `CompareModal` | отдельное состояние |
| 6 | **Умная корзина**: количество, промокоды `DUB10` и `WELCOME`, прогресс бесплатной доставки, анимация «полёта» товара, сохранение в localStorage, оформление заявки с составом заказа | `CartParts`, `Drawers`, `CartPage`, `utils/cartUtils.js` | массивы, расчёты, localStorage |
| 7 | **Избранное и «Вы смотрели»** | `Drawers`, `ProductPage`, `HomePage` | отдельные состояния |
| 8 | **Светлая/тёмная тема** с круговой анимацией (View Transitions API), запоминается, без «мигания» при загрузке | `StoreContext`, `index.html` | состояние интерфейса |
| 9 | **Чат-помощник**: быстрые команды, ответы по ключевым словам и по товарам | `ChatWidget`, `utils/chatBot.js` | логика, a11y (`role="log"`) |
| 10 | **Калькулятор рассрочки и доставки**: платёж по аннуитетной формуле, зоны, подъём на этаж, сборка | `Calculators`, `utils/installment.js` | вычисления, формы |

Дополнительно: пагинация, страница категории `/category/:slug`, skeleton-загрузчики, состояния загрузки/ошибки, расширенная валидация, адаптив, PWA (офлайн-кэш), SEO (мета, Open Graph, JSON-LD), unit-тесты, CI-деплой на GitHub Pages (`.github/workflows/deploy.yml`), аудит (`docs/AUDIT.md`).

## Как проверить
1. `/` → `/catalog` → `/catalog/1` → `/catalog/999` («Товар не найден») → `/order` → `/cart` → `/unknown-page` (404).
2. Каталог: введите «диван», выберите категорию, сортировку «Сначала дешевле», «Только в наличии», перейдите на 2 страницу; ссылку из адресной строки откройте в новой вкладке.
3. Форма: отправьте пустую — появятся ошибки; введите `a@b` и `8900` — ошибки e-mail и телефона; заполните верно — «Заявка принята». Перезагрузите страницу посреди ввода — черновик на месте.
4. Корзина: добавьте товары, примените `DUB10`, обновите страницу — корзина сохранилась.
5. DevTools → Console на всех маршрутах — ошибок быть не должно. Мобильный режим: ширины 320, 375, 768.
6. Автоматически: `npm test`, `npm run contrast`, `npm run audit` (см. `docs/AUDIT.md`).

## Деплой
`VITE_BASE=/kr5-react-shop/ npm run build`, затем `cp dist/index.html dist/404.html` (чтобы прямые ссылки работали на GitHub Pages). Либо запушьте в `main` — workflow сделает это сам (Settings → Pages → Source: GitHub Actions).
