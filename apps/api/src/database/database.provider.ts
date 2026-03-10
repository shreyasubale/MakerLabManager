import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';

export const DATABASE_TOKEN = 'DATABASE';

export const databaseProvider = {
  provide: DATABASE_TOKEN,
  useFactory: () => {
    const dbPath = process.env.DATABASE_URL ?? './data/makerlabmanager.db';
    const sqlite = new Database(dbPath);
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');
    return drizzle(sqlite, { schema });
  },
};

export type DatabaseType = ReturnType<typeof drizzle<typeof schema>>;
