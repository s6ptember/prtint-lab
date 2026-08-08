import { resolve } from 'node:path';
import { z } from 'zod';

const envSchema = z.object({
	DATABASE_URL: z.string().min(1),
	STORAGE_DIR: z.string().min(1),
	ADMIN_PASSWORD: z.string().min(1),
	SESSION_SECRET: z.string().min(32),
	STRIPE_SECRET_KEY: z.string().min(1),
	STRIPE_WEBHOOK_SECRET: z.string().min(1),
	PUBLIC_BASE_URL: z.url(),
	PUBLIC_CURRENCY: z.string().length(3)
});

function readEnv() {
	const parsed = envSchema.safeParse(process.env);

	if (!parsed.success) {
		const details = parsed.error.issues
			.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
			.join('; ');
		throw new Error(`Некорректное окружение. Скопируйте .env.example в .env. ${details}`);
	}

	return parsed.data;
}

const env = readEnv();

export const config = {
	databaseFile: resolve(env.DATABASE_URL.replace(/^file:/, '')),
	storageDir: resolve(env.STORAGE_DIR),
	adminPassword: env.ADMIN_PASSWORD,
	sessionSecret: env.SESSION_SECRET,
	stripeSecretKey: env.STRIPE_SECRET_KEY,
	stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET,
	baseUrl: env.PUBLIC_BASE_URL,
	currency: env.PUBLIC_CURRENCY
};
