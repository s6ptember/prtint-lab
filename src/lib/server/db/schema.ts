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
