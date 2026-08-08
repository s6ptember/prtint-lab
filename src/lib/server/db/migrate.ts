import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from './index.ts';

migrate(db, { migrationsFolder: 'drizzle' });

console.log('migrations applied');
