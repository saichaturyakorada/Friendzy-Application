import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils';
import { getRandomBytesAsync, randomUUID } from 'expo-crypto';

import { getDatabase, type LocalUserRow } from '@/lib/local-db';

/**
 * On-device authentication. Accounts and sessions stay in this device's
 * SQLite database; nothing is sent to a server. Passwords are stored as
 * PBKDF2 hashes with a unique random salt, so the plain password is never
 * written to the database.
 */

const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;
const HASH_PREFIX = 'pbkdf2-sha256';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Result shared by all local account actions. */
export type LocalAuthResult = {
  error: string | null;
  message?: string | null;
};

/** The safe part of a user row — no password hash or salt. */
export type LocalUser = {
  id: string;
  email: string;
  fullName: string;
  createdAt: string;
};

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

function hashPassword(password: string, saltHex: string): string {
  const derived = pbkdf2(sha256, password, hexToBytes(saltHex), {
    c: ITERATIONS,
    dkLen: HASH_BYTES,
  });
  return `${HASH_PREFIX}$${ITERATIONS}$${saltHex}$${bytesToHex(derived)}`;
}

/** Compare hex strings without revealing which character matched first. */
function safeHexEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;

  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function verifyPassword(password: string, stored: string): boolean {
  const [prefix, iterationsText, saltHex, expectedHash] = stored.split('$');
  const iterations = Number(iterationsText);

  if (
    prefix !== HASH_PREFIX ||
    !Number.isInteger(iterations) ||
    iterations <= 0 ||
    !saltHex ||
    !expectedHash
  ) {
    return false;
  }

  const derived = pbkdf2(sha256, password, hexToBytes(saltHex), {
    c: iterations,
    dkLen: HASH_BYTES,
  });
  return safeHexEqual(bytesToHex(derived), expectedHash);
}

function toLocalUser(row: LocalUserRow): LocalUser {
  return {
    id: row.id,
    email: row.email,
    fullName: row.name,
    createdAt: row.created_at,
  };
}

async function saveSession(userId: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT INTO local_session (id, user_id) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET user_id = excluded.user_id',
    [userId],
  );
}

/** Creates a local account and signs it in immediately. */
export async function localSignUp(
  name: string,
  email: string,
  password: string,
): Promise<LocalAuthResult> {
  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!trimmedName) return { error: 'Please enter your name.' };
  if (!EMAIL_PATTERN.test(normalizedEmail)) return { error: 'Please enter a valid email address.' };
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' };

  try {
    const database = await getDatabase();
    const existing = await database.getAllAsync<LocalUserRow>(
      'SELECT id FROM local_users WHERE email = ?',
      [normalizedEmail],
    );
    if (existing.length > 0) {
      return { error: 'An account with this email already exists.' };
    }

    const saltHex = bytesToHex(await getRandomBytesAsync(SALT_BYTES));
    const id = randomUUID();

    await database.runAsync(
      'INSERT INTO local_users (id, name, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, trimmedName, normalizedEmail, hashPassword(password, saltHex), saltHex, new Date().toISOString()],
    );

    await saveSession(id);
    return { error: null };
  } catch (caught) {
    if (messageFromError(caught).includes('UNIQUE constraint failed')) {
      return { error: 'An account with this email already exists.' };
    }
    return { error: messageFromError(caught) };
  }
}

/** Checks the hash and saves a session when the details are correct. */
export async function localSignIn(email: string, password: string): Promise<LocalAuthResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const invalidDetails = 'Email or password is incorrect.';

  if (!EMAIL_PATTERN.test(normalizedEmail) || !password) {
    return { error: invalidDetails };
  }

  try {
    const database = await getDatabase();
    const rows = await database.getAllAsync<LocalUserRow>(
      'SELECT * FROM local_users WHERE email = ?',
      [normalizedEmail],
    );
    const user = rows[0];

    // Do a comparable amount of work even when no user exists, so both
    // failures take a similar amount of time.
    const storedHash = user?.password_hash ?? hashPassword(password, '00'.repeat(SALT_BYTES));
    if (!user || !verifyPassword(password, storedHash)) {
      return { error: invalidDetails };
    }

    await saveSession(user.id);
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Removes the saved session. The account stays on the device. */
export async function localSignOut(): Promise<LocalAuthResult> {
  try {
    const database = await getDatabase();
    await database.runAsync('DELETE FROM local_session WHERE id = 1');
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Changes the display name for the signed-in local account. */
export async function updateLocalUserName(
  userId: string,
  fullName: string,
): Promise<LocalAuthResult> {
  const trimmedName = fullName.trim();
  if (!trimmedName) return { error: 'Please enter your name.' };

  try {
    const database = await getDatabase();
    await database.runAsync('UPDATE local_users SET name = ? WHERE id = ?', [trimmedName, userId]);
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Restores the signed-in user after an app restart, or returns null. */
export async function getCurrentLocalUser(): Promise<LocalUser | null> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<LocalUserRow>(
    `SELECT users.* FROM local_users AS users
     INNER JOIN local_session AS session ON session.user_id = users.id
     WHERE session.id = 1`,
  );
  const row = rows[0];
  return row ? toLocalUser(row) : null;
}
