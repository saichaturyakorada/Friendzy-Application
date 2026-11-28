import { randomUUID } from 'expo-crypto';

import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase, type LocalGroupRow } from '@/lib/local-db';

/**
 * Local groups are stored in SQLite and belong to the signed-in local user.
 * They survive app restarts on this device, but are NOT shared with other
 * phones or users — there is no server in this local prototype.
 */

export type LocalGroup = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
};

export type LocalGroupResult = {
  error: string | null;
};

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

/** Loads only the current user's groups, newest first. */
export async function listLocalGroups(): Promise<LocalGroup[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const rows = await database.getAllAsync<LocalGroupRow>(
    'SELECT * FROM local_groups WHERE owner_id = ? ORDER BY created_at DESC',
    [user.id],
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
  }));
}

/** Creates one group for the current user. The creator is the first member. */
export async function createLocalGroup(name: string, description: string): Promise<LocalGroupResult> {
  const trimmedName = name.trim();

  if (!trimmedName) return { error: 'Please enter a group name.' };

  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to create a group.' };

  try {
    const database = await getDatabase();
    await database.runAsync(
      'INSERT INTO local_groups (id, owner_id, name, description, created_at) VALUES (?, ?, ?, ?, ?)',
      [randomUUID(), user.id, trimmedName, description.trim(), new Date().toISOString()],
    );
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}
