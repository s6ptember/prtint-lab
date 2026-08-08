import { z } from 'zod';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

const configSchema = z.object({
	DATABASE_URL: z.string().min(1),
	STORAGE_DIR: z.string().min(1),
	ADMIN_PASSWORD: z.string().min(1),
	SESSION_SECRET: z.string().min(32),
	STRIPE_SECRET_KEY: z.string().min(1),
	STRIPE_WEBHOOK_SECRET: z.string().min(1),
	PUBLIC_BASE_URL: z.string().url(),
	PUBLIC_CURRENCY: z.string().min(1)
});

const parsed = configSchema.safeParse({
	DATABASE_URL: privateEnv.DATABASE_URL,
	STORAGE_DIR: privateEnv.STORAGE_DIR,
	ADMIN_PASSWORD: privateEnv.ADMIN_PASSWORD,
	SESSION_SECRET: privateEnv.SESSION_SECRET,
	STRIPE_SECRET_KEY: privateEnv.STRIPE_SECRET_KEY,
	STRIPE_WEBHOOK_SECRET: privateEnv.STRIPE_WEBHOOK_SECRET,
	PUBLIC_BASE_URL: publicEnv.PUBLIC_BASE_URL,
	PUBLIC_CURRENCY: publicEnv.PUBLIC_CURRENCY
});

if (!parsed.success) {
	throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
}

export const config = parsed.data;
