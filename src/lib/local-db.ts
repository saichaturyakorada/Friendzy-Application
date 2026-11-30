import { getRandomBytesAsync } from 'expo-crypto';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

/**
 * A real database stored on this device. It works offline and needs no
 * account or server. Data here is NOT shared between phones.
 *
 * `getDatabase()` opens the file once and creates missing tables, so every
 * screen can safely call it without worrying about setup order.
 */
const DATABASE_NAME = 'friendzy.db';
const SINGLE_TAB_LOCK = 'friendzy-database';
const TAB_MESSAGE =
  'FRIENDZY is already open in another tab. Close that tab, then reload this page to create your account.';

let databasePromise: Promise<SQLiteDatabase> | null = null;
let singleTabPromise: Promise<void> | null = null;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isAccessHandleError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes('createSyncAccessHandle') || message.includes('Access Handles');
}

/**
 * On web, SQLite uses browser files that only one tab can own. Claim that
 * ownership here so a second tab gets a friendly message instead of the raw
 * browser error. The lock is released automatically when the tab is closed.
 */
function ensureSingleTab(): Promise<void> {
  if (!singleTabPromise) {
    singleTabPromise = (async () => {
      if (typeof window === 'undefined') return;

      const lockManager = (navigator as Navigator & { locks?: LockManager }).locks;
      if (!lockManager) return;

      const acquired = await new Promise<boolean>((resolve) => {
        void lockManager.request(SINGLE_TAB_LOCK, { ifAvailable: true }, async (lock) => {
          resolve(lock !== null);
          // Hold the lock for as long as this tab is alive.
          if (lock) await new Promise<void>(() => {});
        });
      });

      if (!acquired) throw new Error(TAB_MESSAGE);
    })().catch((error: unknown) => {
      // Let the user retry after closing the other tab.
      singleTabPromise = null;
      throw error;
    });
  }

  return singleTabPromise;
}

/** Retry briefly: a just-closed tab can leave the file handle busy for a moment. */
async function openDatabaseSafely(): Promise<SQLiteDatabase> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await openDatabaseAsync(DATABASE_NAME);
    } catch (error) {
      if (!isAccessHandleError(error)) throw error;
      if (attempt === 4) throw new Error(TAB_MESSAGE);
      await wait(700);
    }
  }
  throw new Error(TAB_MESSAGE);
}

/** Friendly codes skip 0/O/1/I so they are easy to read out loud. */
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Makes a six-character code and retries if another group already has it. */
export async function makeUniqueJoinCode(database: SQLiteDatabase): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const bytes = await getRandomBytesAsync(6);
    const code = Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('');
    const existing = await database.getFirstAsync<{ id: string }>(
      'SELECT id FROM local_groups WHERE join_code = ?',
      [code],
    );
    if (!existing) return code;
  }
  throw new Error('Could not create a unique group code. Please try again.');
}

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

export type LocalGroupRow = {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  join_code: string;
  created_at: string;
};

export type LocalOutingRow = {
  id: string;
  owner_id: string;
  group_id: string | null;
  group_name: string | null;
  title: string;
  when_text: string;
  notes: string;
  created_at: string;
};

export type LocalPollRow = {
  id: string;
  owner_id: string;
  group_id: string | null;
  group_name: string | null;
  question: string;
  options_json: string;
  created_at: string;
};

export type LocalVoteCountRow = {
  option_index: number;
  count: number;
};

export type LocalPlaceFavouriteRow = {
  place_id: string;
};

export type LocalGameRoundRow = {
  id: string;
  user_id: string;
  game_id: string;
  prompt_text: string;
  answer: string | null;
  created_at: string;
};

export async function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      await ensureSingleTab();
      const database = await openDatabaseSafely();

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

        CREATE TABLE IF NOT EXISTS local_groups (
          id TEXT PRIMARY KEY NOT NULL,
          owner_id TEXT NOT NULL,
          name TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          join_code TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          FOREIGN KEY (owner_id) REFERENCES local_users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_local_groups_owner ON local_groups(owner_id);

        CREATE TABLE IF NOT EXISTS local_group_members (
          group_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          joined_at TEXT NOT NULL,
          PRIMARY KEY (group_id, user_id),
          FOREIGN KEY (group_id) REFERENCES local_groups(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES local_users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_local_group_members_user ON local_group_members(user_id);

        CREATE TABLE IF NOT EXISTS local_outings (
          id TEXT PRIMARY KEY NOT NULL,
          owner_id TEXT NOT NULL,
          group_id TEXT,
          title TEXT NOT NULL,
          when_text TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          FOREIGN KEY (owner_id) REFERENCES local_users(id) ON DELETE CASCADE,
          FOREIGN KEY (group_id) REFERENCES local_groups(id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_local_outings_owner ON local_outings(owner_id);

        CREATE TABLE IF NOT EXISTS local_polls (
          id TEXT PRIMARY KEY NOT NULL,
          owner_id TEXT NOT NULL,
          group_id TEXT,
          question TEXT NOT NULL,
          options_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY (owner_id) REFERENCES local_users(id) ON DELETE CASCADE,
          FOREIGN KEY (group_id) REFERENCES local_groups(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS local_votes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          poll_id TEXT NOT NULL,
          voter_id TEXT NOT NULL,
          option_index INTEGER NOT NULL,
          created_at TEXT NOT NULL,
          UNIQUE (poll_id, voter_id),
          FOREIGN KEY (poll_id) REFERENCES local_polls(id) ON DELETE CASCADE,
          FOREIGN KEY (voter_id) REFERENCES local_users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_local_polls_owner ON local_polls(owner_id);
        CREATE INDEX IF NOT EXISTS idx_local_votes_poll ON local_votes(poll_id);

        CREATE TABLE IF NOT EXISTS local_place_favourites (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          place_id TEXT NOT NULL,
          created_at TEXT NOT NULL,
          UNIQUE (user_id, place_id),
          FOREIGN KEY (user_id) REFERENCES local_users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_local_place_favourites_user ON local_place_favourites(user_id);

        CREATE TABLE IF NOT EXISTS local_game_rounds (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          game_id TEXT NOT NULL,
          prompt_text TEXT NOT NULL,
          answer TEXT,
          created_at TEXT NOT NULL,
          FOREIGN KEY (user_id) REFERENCES local_users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_local_game_rounds_user ON local_game_rounds(user_id);

        CREATE TABLE IF NOT EXISTS local_expenses (
          id TEXT PRIMARY KEY NOT NULL,
          group_id TEXT NOT NULL,
          title TEXT NOT NULL,
          total_cents INTEGER NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY (group_id) REFERENCES local_groups(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS local_expense_contributions (
          expense_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          amount_cents INTEGER NOT NULL,
          PRIMARY KEY (expense_id, user_id),
          FOREIGN KEY (expense_id) REFERENCES local_expenses(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES local_users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS local_expense_shares (
          expense_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          amount_cents INTEGER NOT NULL,
          PRIMARY KEY (expense_id, user_id),
          FOREIGN KEY (expense_id) REFERENCES local_expenses(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES local_users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_local_expenses_group ON local_expenses(group_id);
        CREATE INDEX IF NOT EXISTS idx_local_expense_contributions_expense
          ON local_expense_contributions(expense_id);
        CREATE INDEX IF NOT EXISTS idx_local_expense_shares_expense
          ON local_expense_shares(expense_id);
      `);

      // Upgrade databases made before groups had join codes. Two tabs must not
      // reach this point at once (the single-tab guard above prevents that).
      const groupColumns = await database.getAllAsync<{ name: string }>(
        'PRAGMA table_info(local_groups)',
      );
      if (!groupColumns.some((column) => column.name === 'join_code')) {
        await database.execAsync(
          "ALTER TABLE local_groups ADD COLUMN join_code TEXT NOT NULL DEFAULT ''",
        );
      }

      await database.execAsync(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_local_groups_join_code
          ON local_groups(join_code) WHERE join_code <> '';

        INSERT OR IGNORE INTO local_group_members (group_id, user_id, joined_at)
          SELECT id, owner_id, created_at FROM local_groups;
      `);

      // Give older groups a code too, so every group has one.
      const groupsWithoutCode = await database.getAllAsync<{ id: string }>(
        'SELECT id FROM local_groups WHERE join_code = ?',
        [''],
      );
      for (const group of groupsWithoutCode) {
        const code = await makeUniqueJoinCode(database);
        await database.runAsync('UPDATE local_groups SET join_code = ? WHERE id = ?', [
          code,
          group.id,
        ]);
      }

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
