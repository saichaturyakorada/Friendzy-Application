import { randomUUID } from 'expo-crypto';

import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase, type LocalPlaceFavouriteRow } from '@/lib/local-db';
import { PLACE_IDEAS } from '@/lib/local-places';

/**
 * Saved place ideas belong to the current local account on this device.
 * This is a local bookmark list, not a synced "favourites" service.
 */

export type LocalFavouriteResult = {
  error: string | null;
};

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

/** Returns the ids of place ideas this user saved. */
export async function listLocalFavouriteIds(): Promise<string[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const rows = await database.getAllAsync<LocalPlaceFavouriteRow>(
    'SELECT place_id FROM local_place_favourites WHERE user_id = ? ORDER BY created_at DESC',
    [user.id],
  );
  return rows.map((row) => row.place_id);
}

/** Saves or removes one built-in place idea for the current user. */
export async function setLocalFavourite(
  placeId: string,
  saved: boolean,
): Promise<LocalFavouriteResult> {
  if (!PLACE_IDEAS.some((place) => place.id === placeId)) {
    return { error: 'That place idea was not found.' };
  }

  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to save places.' };

  try {
    const database = await getDatabase();
    if (saved) {
      await database.runAsync(
        `INSERT OR IGNORE INTO local_place_favourites (id, user_id, place_id, created_at)
         VALUES (?, ?, ?, ?)`,
        [randomUUID(), user.id, placeId, new Date().toISOString()],
      );
    } else {
      await database.runAsync(
        'DELETE FROM local_place_favourites WHERE user_id = ? AND place_id = ?',
        [user.id, placeId],
      );
    }
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}
