export default async function setup(): Promise<void> {
	const { config } = await import('../src/lib/server/config.ts');
	const { rmSync } = await import('node:fs');

	for (const suffix of ['', '-shm', '-wal']) {
		rmSync(config.databaseFile + suffix, { force: true });
	}

	const { db } = await import('../src/lib/server/db/index.ts');
	const { migrate } = await import('drizzle-orm/better-sqlite3/migrator');

	migrate(db, { migrationsFolder: 'drizzle' });
}
