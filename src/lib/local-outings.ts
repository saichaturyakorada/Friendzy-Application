import { randomUUID } from 'expo-crypto';

import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase, type LocalOutingRow } from '@/lib/local-db';

/**
 * Outings are saved in SQLite for the signed-in local user. An outing can be
 * linked to one of that user's groups. Like the rest of this local prototype,
 * nothing is synced to another phone or user.
 */

export type LocalOuting = {
  id: string;
  title: string;
  whenText: string;
  notes: string;
  groupId: string | null;
  groupName: string | null;
  createdAt: string;
};

export type LocalOutingResult = {
  error: string | null;
};

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

/** Loads the current user's outings, newest first, with the group name if linked. */
export async function listLocalOutings(): Promise<LocalOuting[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const rows = await database.getAllAsync<LocalOutingRow>(
    `SELECT o.*, g.name AS group_name
       FROM local_outings o
       LEFT JOIN local_groups g ON g.id = o.group_id
      WHERE o.owner_id = ?
      ORDER BY o.created_at DESC`,
    [user.id],
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    whenText: row.when_text,
    notes: row.notes,
    groupId: row.group_id,
    groupName: row.group_name,
    createdAt: row.created_at,
  }));
}

/**
 * Creates one outing for the current user. `groupId` is optional; when given,
 * we check it belongs to the same user so no one can link into another account.
 */
export async function createLocalOuting(
  title: string,
  whenText: string,
  notes: string,
  groupId: string | null = null,
): Promise<LocalOutingResult> {
  const trimmedTitle = title.trim();
  const trimmedWhen = whenText.trim();

  if (!trimmedTitle) return { error: 'Please enter an outing title.' };
  if (!trimmedWhen) return { error: 'Please enter when the outing is happening.' };

  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to plan an outing.' };

  try {
    const database = await getDatabase();

    if (groupId) {
      const ownedGroup = await database.getFirstAsync<{ id: string }>(
        'SELECT id FROM local_groups WHERE id = ? AND owner_id = ?',
        [groupId, user.id],
      );
      if (!ownedGroup) return { error: 'That group was not found.' };
    }

    await database.runAsync(
      `INSERT INTO local_outings (id, owner_id, group_id, title, when_text, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        randomUUID(),
        user.id,
        groupId,
        trimmedTitle,
        trimmedWhen,
        notes.trim(),
        new Date().toISOString(),
      ],
    );
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}
