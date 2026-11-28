import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

/**
 * A real database stored on this device. It works offline and needs no
 * account or server. Data here is NOT shared between phones.
 *
 * `getDatabase()` opens the file once and creates missing tables, so every
 * screen can safely call it without worrying about setup order.
 */
const DATABASE_NAME = 'friendzy.db';

let databasePromise: Promise<SQLiteDatabase> | null = null;

export type LocalUserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  salt: string;
  created_at: string;
};

export type LocalSessionRow = {
  id: number;
  user_id: string;
};

export async function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const database = await openDatabaseAsync(DATABASE_NAME);

      await database.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS local_users (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE COLLATE NOCASE,
          password_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS local_session (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          user_id TEXT NOT NULL
        );
      `);

      return database;
    })().catch((error: unknown) => {
      // Allow a retry if opening failed; a failed promise would otherwise be
      // cached forever.
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}
