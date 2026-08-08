# PrintLab. Техническое задание

**Версия ядра: v1**

Changelog:

- v1: первая редакция. Зафиксированы схема БД, контракты HTTP, формула цены, список UI-примитивов, шесть стадий.

Правило версионирования: файл меняется только append-only. Любая правка контракта (схема БД, типы, форма эндпоинта, формула цены) бампает версию и дописывает строку в changelog. Сессия не меняет контракт молча.

---

## 1. Проект

PrintLab продаёт услуги 3D-печати через одностраничный сайт с корзиной.

Два сценария покупки:

1. Пользователь грузит свой STL, крутит его в браузере, выбирает цвет и размер, видит цену, кладёт в корзину.
2. Пользователь берёт готовую модель из каталога (товар с фиксированным ценником, заведён через админку) и кладёт в корзину.

Дальше оба сценария сходятся: корзина, страница заказа с адресом, оплата через Stripe Checkout, страница статуса.

Аудитория: частные заказчики без опыта в 3D. Интерфейс на русском.

Проект учебный. Приоритет: рабочий сквозной сценарий и чистый типизированный код. Регистрация, личный кабинет, доставка с расчётом тарифов, скидки, промокоды, мультивалютность в объём не входят.

Единицы: миллиметры для размеров, целые центы для денег.

---

## 2. Стек

Рантайм и фреймворк:

- SvelteKit 2 + Svelte 5 (руны), TypeScript strict
- adapter-node
- Vite

Данные:

- SQLite через better-sqlite3
- Drizzle ORM + drizzle-kit (миграции генерируются из схемы)

UI:

- TailwindCSS v4 через `@tailwindcss/vite`, конфиг в CSS (`@theme` в `src/app.css`), без `tailwind.config.js`
- Собственные примитивы, список в разделе 12

3D:

- three (STLLoader, GLTFLoader, OrbitControls из `three/examples/jsm`)
- three грузится динамическим импортом, в начальный бандл лендинга не попадает

Оплата:

- Stripe Checkout (hosted), Node SDK `stripe`

Валидация:

- zod на границах (тело запросов, form actions, env)

Качество:

- eslint, prettier (+ `prettier-plugin-svelte`, `prettier-plugin-tailwindcss`)
- svelte-check
- knip (мёртвый код, неиспользуемые зависимости и экспорты)
- vitest (юнит и интеграционные тесты)
- fast-check только на формуле цены

Полный список зависимостей фиксирован здесь. Новая зависимость добавляется только после явного согласования, а не по ходу задачи.

---

## 3. Структура папок

```
src/
  app.css                       tailwind @theme, глобальные стили
  app.d.ts                      App.Locals: cartId, admin
  hooks.server.ts               выдача cart cookie, чтение админ-сессии
  lib/
    domain/                     чистая логика, без импортов из $app и БД
      pricing.ts
      cart.ts
      format.ts
    types/
      index.ts                  общие типы, раздел 6
    server/
      config.ts                 единая точка чтения env
      db/
        schema.ts               Drizzle-схема, раздел 5
        index.ts                инстанс db
        seed.ts                 фикстуры
      stl/
        parse.ts                парсер STL, объём, bbox
      storage/
        files.ts                сохранение и чтение файлов на диске
      catalog/
        products.ts
        colors.ts
      cart/
        service.ts              чтение и мутации корзины, пересчёт цен
      orders/
        service.ts              создание заказа из корзины, смена статуса
      payments/
        stripe.ts               клиент Stripe
        checkout.ts             создание Checkout Session
        webhook.ts              обработчик события, идемпотентность
      auth/
        admin.ts                логин, сессия, guard
    ui/                         примитивы, раздел 12
    components/                 составные компоненты витрины
      Viewer3D.svelte
      ModelDropzone.svelte
      Configurator.svelte
      ProductCard.svelte
      CartLine.svelte
    three/
      scene.ts                  общая сборка сцены, света, контролов
  routes/
    +layout.svelte
    +layout.server.ts           корзина в layout data
    +page.svelte                лендинг: hero, конфигуратор, каталог, шаги
    +page.server.ts             load каталога, цветов, настроек
    api/
      uploads/+server.ts
      price/+server.ts
      cart/+server.ts
      cart/items/+server.ts
      cart/items/[id]/+server.ts
      stripe/webhook/+server.ts
    files/[...path]/+server.ts  отдача файлов из storage
    cart/+page.svelte
    cart/+page.server.ts
    checkout/+page.svelte
    checkout/+page.server.ts
    order/[number]/+page.svelte
    order/[number]/+page.server.ts
    admin/
      +layout.server.ts         guard
      login/
      products/
      colors/
      orders/
      settings/
static/
storage/                        uploads/, models/, posters/ (в .gitignore)
data/                           printlab.db (в .gitignore)
drizzle/                        сгенерированные миграции
tests/
  fixtures/                     cube-bin.stl, cube-ascii.stl, broken.stl
```

Правило слоёв: `lib/domain` не знает про БД, Stripe и SvelteKit. `lib/server` не импортируется в компоненты. Компоненты не ходят в БД, только через `load` и эндпоинты.

---

## 4. Конфигурация и окружение

`src/lib/server/config.ts` читает env один раз, валидирует zod-схемой и падает на старте при нехватке переменной. Прямые обращения к `process.env` в коде запрещены.

`.env.example`:

```
DATABASE_URL=file:./data/printlab.db
STORAGE_DIR=./storage
ADMIN_PASSWORD=change-me
SESSION_SECRET=change-me-32-chars-min
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
PUBLIC_BASE_URL=http://localhost:5173
PUBLIC_CURRENCY=usd
```

Валюта берётся из `PUBLIC_CURRENCY` и нигде не хардкодится. Форматирование через `Intl.NumberFormat('ru-RU', { style: 'currency', currency })` в `lib/domain/format.ts`.

Локальная разработка идёт на тестовых ключах Stripe и `stripe listen --forward-to localhost:5173/api/stripe/webhook`. Реальные ключи не блокируют разработку.

---

## 5. Схема БД

Drizzle, SQLite. Таблицы ниже полные, поля не додумываются.

```ts
import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const settings = sqliteTable('settings', {
	id: integer('id').primaryKey(),
	basePriceCents: integer('base_price_cents').notNull().default(300),
	pricePerCm3Cents: integer('price_per_cm3_cents').notNull().default(120),
	minPriceCents: integer('min_price_cents').notNull().default(500),
	minSizeMm: integer('min_size_mm').notNull().default(20),
	maxSizeMm: integer('max_size_mm').notNull().default(250),
	maxUploadBytes: integer('max_upload_bytes').notNull().default(52428800),
	heroGlbPath: text('hero_glb_path').notNull().default('models/hero.glb'),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

export const colors = sqliteTable('colors', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	hex: text('hex').notNull(),
	isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
	sortOrder: integer('sort_order').notNull().default(0)
});

export const products = sqliteTable(
	'products',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		slug: text('slug').notNull(),
		title: text('title').notNull(),
		description: text('description').notNull().default(''),
		priceCents: integer('price_cents').notNull(),
		glbPath: text('glb_path').notNull(),
		posterPath: text('poster_path'),
		isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
		sortOrder: integer('sort_order').notNull().default(0),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
	},
	(t) => [uniqueIndex('products_slug_idx').on(t.slug)]
);

export const uploads = sqliteTable('uploads', {
	id: text('id').primaryKey(),
	originalName: text('original_name').notNull(),
	storedPath: text('stored_path').notNull(),
	sizeBytes: integer('size_bytes').notNull(),
	triangles: integer('triangles').notNull(),
	volumeMm3: real('volume_mm3').notNull(),
	bboxXMm: real('bbox_x_mm').notNull(),
	bboxYMm: real('bbox_y_mm').notNull(),
	bboxZMm: real('bbox_z_mm').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
});

export const carts = sqliteTable('carts', {
	id: text('id').primaryKey(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

export const cartItems = sqliteTable(
	'cart_items',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		cartId: text('cart_id')
			.notNull()
			.references(() => carts.id, { onDelete: 'cascade' }),
		kind: text('kind', { enum: ['product', 'custom'] }).notNull(),
		productId: integer('product_id').references(() => products.id),
		uploadId: text('upload_id').references(() => uploads.id),
		colorId: integer('color_id')
			.notNull()
			.references(() => colors.id),
		targetSizeMm: integer('target_size_mm'),
		quantity: integer('quantity').notNull().default(1),
		unitPriceCents: integer('unit_price_cents').notNull(),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
	},
	(t) => [index('cart_items_cart_idx').on(t.cartId)]
);

export const orders = sqliteTable(
	'orders',
	{
		id: text('id').primaryKey(),
		number: text('number').notNull(),
		status: text('status', { enum: ['pending', 'paid', 'failed', 'cancelled'] })
			.notNull()
			.default('pending'),
		customerName: text('customer_name').notNull(),
		customerPhone: text('customer_phone').notNull(),
		customerEmail: text('customer_email').notNull(),
		addressCity: text('address_city').notNull(),
		addressLine: text('address_line').notNull(),
		addressPostcode: text('address_postcode').notNull(),
		comment: text('comment').notNull().default(''),
		totalCents: integer('total_cents').notNull(),
		currency: text('currency').notNull(),
		stripeSessionId: text('stripe_session_id'),
		stripePaymentIntentId: text('stripe_payment_intent_id'),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
		paidAt: integer('paid_at', { mode: 'timestamp' })
	},
	(t) => [uniqueIndex('orders_number_idx').on(t.number), index('orders_status_idx').on(t.status)]
);

export const orderItems = sqliteTable(
	'order_items',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		orderId: text('order_id')
			.notNull()
			.references(() => orders.id, { onDelete: 'cascade' }),
		kind: text('kind', { enum: ['product', 'custom'] }).notNull(),
		title: text('title').notNull(),
		colorName: text('color_name').notNull(),
		colorHex: text('color_hex').notNull(),
		targetSizeMm: integer('target_size_mm'),
		quantity: integer('quantity').notNull(),
		unitPriceCents: integer('unit_price_cents').notNull(),
		productId: integer('product_id'),
		uploadId: text('upload_id'),
		stlPath: text('stl_path')
	},
	(t) => [index('order_items_order_idx').on(t.orderId)]
);

export const stripeEvents = sqliteTable('stripe_events', {
	id: text('id').primaryKey(),
	type: text('type').notNull(),
	receivedAt: integer('received_at', { mode: 'timestamp' }).notNull()
});

export const adminSessions = sqliteTable('admin_sessions', {
	token: text('token').primaryKey(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
});
```

Инварианты, которые держит код в `lib/server/cart/service.ts`:

- `kind = 'product'`: `productId` заполнен, `uploadId` и `targetSizeMm` пустые.
- `kind = 'custom'`: `uploadId` и `targetSizeMm` заполнены, `productId` пустой.
- `quantity` в диапазоне 1..20.
- `unitPriceCents` в `cart_items` это снимок на момент добавления. Итог заказа пересчитывается заново на сервере перед созданием Checkout Session.

`settings` содержит ровно одну строку с `id = 1`. Сид создаёт её, код читает через `getSettings()` и падает, если строки нет.

`orderItems` хранит снимок: название, цвет, размер, цена. Изменение товара или цен в админке не переписывает историю заказов.

Миграции генерируются командой `drizzle-kit generate` из схемы и применяются `drizzle-kit migrate`. Файлы в `drizzle/` руками не редактируются.

---

## 6. Общие типы

`src/lib/types/index.ts`. Эти типы шарят несколько модулей, их нельзя переопределять локально.

```ts
export type Cents = number;

export type PricingSettings = {
	basePriceCents: Cents;
	pricePerCm3Cents: Cents;
	minPriceCents: Cents;
	minSizeMm: number;
	maxSizeMm: number;
};

export type ModelStats = {
	triangles: number;
	volumeMm3: number;
	bbox: { x: number; y: number; z: number };
};

export type UploadResult = {
	uploadId: string;
	stats: ModelStats;
	suggestedSizeMm: number;
	unitPriceCents: Cents;
};

export type ColorView = { id: number; name: string; hex: string };

export type ProductView = {
	id: number;
	slug: string;
	title: string;
	description: string;
	priceCents: Cents;
	glbUrl: string;
	posterUrl: string | null;
};

export type CartLineView = {
	id: number;
	kind: 'product' | 'custom';
	title: string;
	color: ColorView;
	targetSizeMm: number | null;
	quantity: number;
	unitPriceCents: Cents;
	totalCents: Cents;
	previewUrl: string | null;
};

export type CartView = {
	lines: CartLineView[];
	itemsCount: number;
	totalCents: Cents;
	currency: string;
};

export type CustomerInput = {
	name: string;
	phone: string;
	email: string;
	city: string;
	address: string;
	postcode: string;
	comment: string;
};

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export type ApiError = { error: string; message: string };
```

Клиент получает только `*View` типы. Строки БД наружу не отдаются.

---

## 7. Расчёт цены

Чистая логика в `src/lib/domain/pricing.ts`, без импортов БД.

Модель считается сплошной. Реального расчёта заполнения, поддержек и времени печати нет, это учебный проект.

```
bboxMax  = max(bbox.x, bbox.y, bbox.z)          мм, из STL как есть
scale    = targetSizeMm / bboxMax
volCm3   = volumeMm3 * scale^3 / 1000
raw      = basePriceCents + round(volCm3 * pricePerCm3Cents)
unit     = max(raw, minPriceCents)
```

Экспорты:

```ts
export function scaleFactor(bboxMaxMm: number, targetSizeMm: number): number;
export function scaledVolumeCm3(volumeMm3: number, bboxMaxMm: number, targetSizeMm: number): number;
export function customUnitPrice(
	stats: ModelStats,
	targetSizeMm: number,
	pricing: PricingSettings
): Cents;
export function assertSizeAllowed(targetSizeMm: number, pricing: PricingSettings): void;
export function suggestedSize(stats: ModelStats, pricing: PricingSettings): number;
```

`suggestedSize` возвращает `bboxMax`, зажатый в диапазон `[minSizeMm, maxSizeMm]`, и округлённый до целых миллиметров. Это стартовое положение слайдера.

Инварианты:

- результат целый и не меньше `minPriceCents`;
- при росте `targetSizeMm` цена не убывает;
- `targetSizeMm` вне `[minSizeMm, maxSizeMm]` роняет `assertSizeAllowed`;
- цена не зависит от цвета.

Цена товара из каталога берётся из `products.priceCents` без пересчёта.

Сервер считает цену заново на каждом шаге: при добавлении в корзину, при смене количества, при создании Checkout Session. Значение, пришедшее с клиента, не используется никогда.

---

## 8. STL и GLB

Разделение форматов жёсткое:

- пользователь грузит **только STL** (`.stl`, binary или ASCII);
- сайт показывает **GLB** для hero-модели и товаров каталога;
- превью загруженного STL рисуется в браузере из того же файла, который лежит в инпуте. Конвертация STL в GLB не нужна и не делается.

### Парсер

`src/lib/server/stl/parse.ts`:

```ts
export function parseStl(buffer: Buffer): ModelStats;
```

Определение типа: если `buffer.length >= 84` и `84 + 50 * count === buffer.length`, где `count` это uint32 по смещению 80, файл считается бинарным. Иначе парсится как ASCII.

Объём: сумма знаковых объёмов тетраэдров `dot(v1, cross(v2, v3)) / 6` по всем треугольникам, результат берётся по модулю. Bbox: минимумы и максимумы по осям. STL не хранит единицы, считаем миллиметры.

Отказы (422 с понятным русским текстом):

- ноль треугольников;
- больше 1 000 000 треугольников;
- объём меньше 1 мм³;
- нечитаемая структура файла.

### Хранение

`storage/uploads/<uuid>.stl` для пользовательских моделей, `storage/models/` и `storage/posters/` для админских GLB и картинок. Отдача через `routes/files/[...path]/+server.ts` с проверкой на выход за пределы `STORAGE_DIR` и с `Content-Type` по расширению. Прямой доступ к диску из компонентов запрещён.

Приём файла: `request.formData()`, проверка `maxUploadBytes` до чтения в память, проверка расширения и парсинг. Файл сохраняется только после успешного парсинга.

### Просмотрщик

`src/lib/components/Viewer3D.svelte`:

```
props: {
  src: string | Blob;
  kind: 'glb' | 'stl';
  color?: string;
  autoRotate?: boolean;
  class?: string;
}
```

Требования:

- three и лоадеры подключаются `await import(...)` внутри `onMount`;
- сцена, свет, камера и `OrbitControls` собираются в `lib/three/scene.ts`, компонент их не дублирует;
- модель центруется и вписывается в кадр по bbox;
- для `kind: 'stl'` материал красится в `color`, для GLB материалы модели не трогаются;
- `ResizeObserver` на контейнер;
- на `$effect` cleanup останавливается `requestAnimationFrame`, вызывается `dispose()` у геометрий, материалов и рендерера, `canvas` удаляется. Утечка контекста WebGL считается багом.

Карточки каталога показывают `posterUrl` картинкой. 3D открывается в модалке по клику. Одновременно на странице живёт максимум один WebGL-контекст помимо hero.

---

## 9. Контракты HTTP

Всё тело запросов и ответов проходит zod-схему. Ошибка отдаётся как `ApiError` с русским `message`.

| Метод  | Путь                   | Тело                                                                | Ответ                            |
| ------ | ---------------------- | ------------------------------------------------------------------- | -------------------------------- |
| POST   | `/api/uploads`         | multipart, поле `file`                                              | `UploadResult`                   |
| POST   | `/api/price`           | `{ uploadId, targetSizeMm, quantity }`                              | `{ unitPriceCents, totalCents }` |
| GET    | `/api/cart`            | нет                                                                 | `CartView`                       |
| POST   | `/api/cart/items`      | `{ kind, productId?, uploadId?, colorId, targetSizeMm?, quantity }` | `CartView`                       |
| PATCH  | `/api/cart/items/[id]` | `{ quantity }`                                                      | `CartView`                       |
| DELETE | `/api/cart/items/[id]` | нет                                                                 | `CartView`                       |
| POST   | `/api/stripe/webhook`  | raw body Stripe                                                     | `{ received: true }`             |

Коды ошибок: 400 невалидное тело, 404 нет записи, 413 файл больше лимита, 422 битый STL или размер вне диапазона, 409 корзина пуста при оформлении.

Form actions вместо JSON там, где это оформление:

- `/checkout` action `default`: валидирует `CustomerInput`, пересчитывает корзину, создаёт заказ в статусе `pending`, создаёт Checkout Session, отвечает `redirect(303, session.url)`;
- `/admin/*`: все админские мутации только через actions.

Идентификация корзины: `hooks.server.ts` читает cookie `cart_id`, при отсутствии генерирует uuid, создаёт строку в `carts`, ставит cookie `httpOnly`, `sameSite: 'lax'`, `path: '/'`, срок 30 дней и кладёт значение в `locals.cartId`. Клиент id корзины не присылает.

---

## 10. Stripe

Поток:

1. Пользователь заполняет форму на `/checkout`.
2. Сервер пересчитывает позиции, создаёт `orders` со статусом `pending` и `orderItems` снимком.
3. Сервер создаёт Checkout Session: `mode: 'payment'`, `line_items` из позиций заказа, `metadata.orderId`, `client_reference_id = order.id`, `success_url = {PUBLIC_BASE_URL}/order/{number}`, `cancel_url = {PUBLIC_BASE_URL}/checkout?cancelled=1`.
4. `orders.stripeSessionId` пишется до редиректа.
5. Пользователь платит на стороне Stripe.
6. Webhook `checkout.session.completed` переводит заказ в `paid`, пишет `stripePaymentIntentId` и `paidAt`.

Статус заказа меняет только webhook. Возврат на `success_url` ничего не подтверждает и показывает актуальный статус из БД.

Обрабатываемые события: `checkout.session.completed`, `checkout.session.expired` (в `cancelled`), `payment_intent.payment_failed` (в `failed`).

Идемпотентность (обязательна, Stripe шлёт ретраи):

- подпись проверяется через `stripe.webhooks.constructEvent` на сыром теле, `request.text()` до любого парсинга;
- обработчик в одной транзакции пытается вставить `event.id` в `stripe_events`;
- конфликт по первичному ключу означает повтор, обработчик выходит с 200 и ничего не меняет;
- переход `paid → paid` не переписывает `paidAt`;
- любая внутренняя ошибка отдаёт 500, чтобы Stripe повторил доставку.

Корзина очищается после успешного webhook, не после редиректа.

---

## 11. Админка

Авторизация одним паролем, без таблицы пользователей.

- `/admin/login`: form action сравнивает ввод с `ADMIN_PASSWORD` через `timingSafeEqual`, пишет строку в `admin_sessions` со сроком 7 дней, ставит cookie `admin_session` (`httpOnly`, `secure` в проде, `sameSite: 'lax'`).
- `hooks.server.ts` читает токен, чистит просрочку, кладёт `locals.admin: boolean`.
- `routes/admin/+layout.server.ts` делает `redirect(303, '/admin/login')` при `locals.admin === false`. Guard живёт в одном месте, отдельные страницы его не дублируют.

Разделы:

- **Товары**: список, создание, редактирование, загрузка GLB и постера, цена, активность, порядок сортировки, удаление (мягкое, через `isActive = false`).
- **Цвета**: название, hex, активность, порядок.
- **Заказы**: список с фильтром по статусу, карточка заказа с позициями, контактами и адресом, скачивание STL по позициям, ручная смена статуса на `cancelled`.
- **Настройки**: `basePriceCents`, `pricePerCm3Cents`, `minPriceCents`, `minSizeMm`, `maxSizeMm`, hero-модель.

Админка на русском, без 3D-редакторов и без предпросмотра сцены. Достаточно списка и формы.

---

## 12. UI-компоненты

Примитивы в `src/lib/ui`, собираются в стадии 1 до старта витрины. Составные компоненты витрины их переиспользуют и не пишут свои кнопки и инпуты.

| Компонент                | Пропсы                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `Button.svelte`          | `variant: 'primary' \| 'ghost' \| 'danger'`, `size: 'sm' \| 'md' \| 'lg'`, `loading`, `disabled`, `type`, `href` |
| `Input.svelte`           | `value` (bindable), `type`, `placeholder`, `invalid`, `disabled`, `name`                                         |
| `Textarea.svelte`        | `value` (bindable), `rows`, `placeholder`, `name`                                                                |
| `Select.svelte`          | `value` (bindable), `options: { value, label }[]`, `name`                                                        |
| `Field.svelte`           | `label`, `error`, `hint`, слот                                                                                   |
| `Card.svelte`            | `padding: 'sm' \| 'md'`, слот                                                                                    |
| `Badge.svelte`           | `tone: 'neutral' \| 'success' \| 'warning' \| 'danger'`, слот                                                    |
| `Modal.svelte`           | `open` (bindable), `title`, слот, закрытие по Esc и клику вне                                                    |
| `Alert.svelte`           | `tone`, `title`, слот                                                                                            |
| `Spinner.svelte`         | `size`                                                                                                           |
| `Dropzone.svelte`        | `accept`, `maxBytes`, `onfile: (f: File) => void`, drag-over состояние                                           |
| `RangeInput.svelte`      | `value` (bindable), `min`, `max`, `step`, `suffix`                                                               |
| `ColorSwatch.svelte`     | `color: ColorView`, `selected`, `onselect`                                                                       |
| `QuantityStepper.svelte` | `value` (bindable), `min`, `max`                                                                                 |
| `Price.svelte`           | `cents`, `currency`, `size`                                                                                      |
| `Table.svelte`           | `columns: { key, label, width? }[]`, `rows`, слот ячейки                                                         |
| `EmptyState.svelte`      | `title`, `description`, слот действия                                                                            |

Все примитивы на Svelte 5 рунах (`$props`, `$state`, `$bindable`, `$derived`), сниппеты вместо старых слотов. Стилизация только Tailwind-классами, без `<style>` блоков и без inline-стилей кроме динамических размеров канваса.

Роут `/kitchen-sink` рендерит каждый примитив во всех состояниях. Он существует до конца проекта и служит проверкой, что примитивы живы. В `knip.json` он добавлен в `entry`.

---

## 13. Лендинг

Один роут `/`, секции как компоненты в `routes/_sections/` или `lib/components`, порядок сверху вниз.

1. **Hero**: заголовок, абзац про услугу, три коротких пункта (материалы, сроки, точность), кнопка со скроллом к конфигуратору. Справа `Viewer3D` с hero-GLB и `autoRotate`. На мобильном модель уходит под текст и занимает не больше 40vh.
2. **Конфигуратор**: `Dropzone` для STL, после загрузки слева `Viewer3D` с превью из Blob, справа палитра `ColorSwatch`, `RangeInput` размера в мм с подписью габаритов, `QuantityStepper`, крупная цена и кнопка в корзину. Цена перезапрашивается через `/api/price` с дебаунсом 250 мс. Пока запрос идёт, показывается прошлое значение приглушённым, не спиннер вместо цифры.
3. **Каталог**: сетка карточек товаров, постер, название, цена, кнопка в корзину с выбором цвета в модалке. Пустой каталог показывает `EmptyState`.
4. **Как это работает**: три шага текстом, без иллюстраций.
5. **Футер**: контакты, ссылка на админку не выводится.

Хедер в layout: логотип, ссылки на секции, иконка корзины со счётчиком из `+layout.server.ts`.

---

## 14. Тесты

Vitest. Тесты выводятся из критериев приёмки стадии, а не из готового кода. Тест, который повторяет реализацию вместе с её багами, считается отсутствующим.

Обязательный минимум:

**Цена (`tests/pricing.test.ts`)**

- куб 20 мм при `targetSizeMm = 20` даёт ожидаемую цену по формуле вручную;
- удвоение размера умножает объёмную часть на 8;
- крошечная модель упирается в `minPriceCents`;
- размер вне диапазона роняет `assertSizeAllowed`;
- fast-check: цена целая, не меньше минимума, не убывает с ростом размера.

**Парсер STL (`tests/stl.test.ts`)**

- бинарный куб 20 мм: 12 треугольников, объём 8000 мм³ с допуском 0.1%, bbox 20×20×20;
- ASCII-куб даёт тот же результат;
- битый файл роняет `parseStl`;
- файл с нулём треугольников роняет `parseStl`.

**Корзина (`tests/cart.test.ts`)**

- сумма строк равна итогу корзины;
- количество вне 1..20 отклоняется;
- позиция `custom` без `uploadId` отклоняется;
- удаление строки пересчитывает итог.

**Webhook (`tests/webhook.test.ts`)**

- `checkout.session.completed` переводит заказ в `paid` и проставляет `paidAt`;
- то же событие, доставленное дважды, оставляет один `paid`, один `paidAt` и одну строку в `stripe_events`;
- событие с неизвестным `orderId` отдаёт 200 и не падает;
- битая подпись отдаёт 400.

Тесты гоняются на отдельной БД в памяти или во временном файле, продовая `data/printlab.db` не трогается. Stripe в тестах подменяется фейком, реальная сеть не дёргается. Playwright в объём не входит.

В сессиях Claude Code при написании тестов подключается скилл `engineering:testing-strategy`.

---

## 15. Правила кода и конвенции

Код:

- TypeScript strict, `any` запрещён, `unknown` с сужением допустим;
- **комментариев в коде нет**. Имя функции и типы объясняют смысл. Исключение: `// @ts-expect-error` с причиной и обязательные прагмы;
- закомментированный код не коммитится;
- деньги только целыми центами, `float` для денег запрещён;
- никакой бизнес-логики в `.svelte`, она живёт в `lib/domain` и `lib/server`;
- один экспорт на файл там, где это модуль домена, никаких barrel-файлов кроме `lib/types/index.ts`;
- мёртвый код удаляется сразу, `knip` держит это машинно.

Язык:

- интерфейс, тексты ошибок для пользователя, письма: русский;
- код, имена переменных, коммиты, заголовки и тела PR: английский.

Коммиты, Conventional Commits, всегда:

```
type(scope): summary
```

`type` из набора `feat|fix|test|refactor|chore|docs`. `summary` в императиве, со строчной, без точки, до 50 символов. Тело только когда нужно объяснить причину, а не содержание диффа.

Сессия коммитит сама по ходу работы, маленькими логическими коммитами после каждого осмысленного шага. Сваливать стадию одним коммитом в конце запрещено. Каждый коммит по возможности проходит тайпчек.

Проза в PR и документации подчиняется скиллу `stop-slop`: активный залог, конкретика, без филлеров, без em-dash.

---

## 16. Definition of Done

Задача закрыта, когда одновременно:

1. `npm run format:check` чистый
2. `npm run lint` чистый
3. `npm run check` (svelte-check) без ошибок и без warnings
4. `npm run knip` без находок
5. `npm run test` зелёный, тесты из критериев приёмки стадии написаны
6. `npm run build` проходит
7. фича проверена руками в браузере по критериям приёмки
8. коммиты по конвенции, ветка смёржена

Скрипты в `package.json` называются ровно так.

---

## 17. Дорожная карта

Шесть стадий, строго по порядку. Следующая не начинается, пока предыдущая не прошла Definition of Done. Внутри стадии задачи выполняются последовательно, диффом на задачу, а не всей стадией сразу.

### Стадия 1. Скелет и тулинг

Цель: пустой, но полностью оснащённый проект, на котором зелёные все гейты.

Объём:

- `npm create svelte`, adapter-node, TypeScript strict;
- Tailwind v4 через `@tailwindcss/vite`, токены в `@theme`: шкала серых, акцент, радиусы, тени, шрифт;
- eslint, prettier с плагинами, svelte-check, knip, vitest, все скрипты из раздела 16;
- `lib/server/config.ts` с zod-валидацией env, `.env.example`;
- Drizzle: схема из раздела 5, первая миграция, `db` инстанс, `seed.ts` (настройки, 6 цветов, 3 товара, hero-модель);
- `hooks.server.ts`: cookie корзины, чтение админ-сессии;
- `routes/files/[...path]` с защитой от выхода за `STORAGE_DIR`;
- layout: хедер, футер, навигация массивом в одном файле;
- все примитивы из раздела 12 и роут `/kitchen-sink`;
- `lib/domain/format.ts`: деньги, миллиметры, номер заказа.

Критерии приёмки: `npm run dev` поднимается на чистом клоне после `cp .env.example .env`, миграции и сид отрабатывают одной командой, `/kitchen-sink` показывает все примитивы, все шесть гейтов зелёные.

Тесты: `format.test.ts` на форматирование денег и размеров.

### Стадия 2. Витрина и 3D

Цель: главная страница выглядит как продукт, GLB крутится, каталог живой из БД.

Объём:

- `lib/three/scene.ts` и `Viewer3D.svelte` для GLB;
- Hero с моделью из `settings.heroGlbPath`;
- `+page.server.ts`: загрузка активных товаров, цветов, настроек;
- секция каталога, `ProductCard`, модалка с 3D по клику;
- секция «как это работает», футер;
- адаптив от 360px, hero-модель ленивая (`IntersectionObserver`).

Критерии приёмки: модель грузится и вращается, уход со страницы не оставляет WebGL-контекст, каталог рендерится из сида, пустой каталог даёт `EmptyState`, Lighthouse Performance на десктопе не ниже 80.

Тесты: нет автотестов, проверка ручная. Утечку контекста проверить через `WEBGL_lose_context` в консоли.

### Стадия 3. Загрузка STL, конфигуратор, цена

Цель: пользователь грузит файл, видит модель и честную цену.

Объём:

- `lib/server/stl/parse.ts`;
- `lib/server/storage/files.ts`;
- `POST /api/uploads` с лимитами и русскими ошибками;
- `lib/domain/pricing.ts` целиком;
- `POST /api/price`;
- `Dropzone`, превью STL из Blob, палитра, слайдер размера, счётчик, цена;
- подпись габаритов после масштабирования.

Критерии приёмки: бинарный и ASCII STL грузятся, битый файл даёт понятную ошибку без падения страницы, слайдер меняет цену с дебаунсом, цена всегда приходит с сервера, размер вне диапазона недоступен в UI и отбивается на сервере.

Тесты: `pricing.test.ts`, `stl.test.ts` из раздела 14.

### Стадия 4. Корзина

Цель: обе сущности складываются в корзину и переживают перезагрузку.

Объём:

- `lib/server/cart/service.ts`: чтение с джойнами, добавление, смена количества, удаление, пересчёт;
- четыре эндпоинта корзины;
- добавление товара каталога с выбором цвета;
- страница `/cart`: строки, превью, количество, удаление, итог, кнопка к оформлению;
- счётчик в хедере через `+layout.server.ts`;
- пустая корзина показывает `EmptyState`.

Критерии приёмки: корзина живёт после перезагрузки и в новой вкладке, чужая корзина по подделанной cookie не открывается, изменение цены в настройках не ломает существующие строки, оба типа позиций считаются в одном итоге.

Тесты: `cart.test.ts` из раздела 14.

### Стадия 5. Оформление и Stripe

Цель: сквозная оплата от корзины до статуса `paid`.

Объём:

- `/checkout`: форма контактов и адреса, zod-валидация, ошибки полями;
- `lib/server/orders/service.ts`: пересчёт, создание заказа и снимка позиций, генерация номера вида `PL-000123`;
- `lib/server/payments/checkout.ts`: Checkout Session;
- `POST /api/stripe/webhook` с проверкой подписи и дедупом по `stripe_events`;
- `/order/[number]`: статус, состав, сумма, подсказка при `pending`;
- очистка корзины после успешного webhook.

Критерии приёмки: тестовая карта проводит заказ до `paid`, повторная доставка того же события ничего не меняет, отмена на стороне Stripe возвращает на `/checkout` с сохранённой корзиной, `success_url` при задержке webhook показывает `pending`, а не ложный успех.

Тесты: `webhook.test.ts` из раздела 14.

### Стадия 6. Админка

Цель: заказы видно, товары и цены заводятся без правки кода.

Объём:

- логин по паролю, сессии, guard в `+layout.server.ts`;
- CRUD товаров с загрузкой GLB и постера;
- CRUD цветов;
- список заказов с фильтром, карточка заказа, скачивание STL, отмена;
- форма настроек ценообразования и hero-модели;
- финальный проход knip и удаление всего неиспользуемого.

Критерии приёмки: без cookie любой `/admin/*` редиректит на логин, новый товар появляется на витрине без перезапуска, изменение тарифа влияет на новые расчёты и не трогает старые заказы, STL заказа скачивается, `npm run knip` пустой.

Тесты: `admin-guard.test.ts` на редирект неавторизованного и доступ авторизованного.
