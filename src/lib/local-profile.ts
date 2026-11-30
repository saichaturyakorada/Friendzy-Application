import { getDatabase } from '@/lib/local-db';

/** Counts shown on the Profile screen, read from this device's database. */
export type LocalStats = {
  groups: number;
  outings: number;
  polls: number;
  favourites: number;
};

export async function getLocalStats(userId: string): Promise<LocalStats> {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    groups: number;
    outings: number;
    polls: number;
    favourites: number;
  }>(
    `SELECT
       (SELECT COUNT(*) FROM local_groups WHERE owner_id = ?) AS groups,
       (SELECT COUNT(*) FROM local_outings WHERE owner_id = ?) AS outings,
       (SELECT COUNT(*) FROM local_polls WHERE owner_id = ?) AS polls,
       (SELECT COUNT(*) FROM local_place_favourites WHERE user_id = ?) AS favourites`,
    [userId, userId, userId, userId],
  );

  const row = rows[0];
  return {
    groups: row?.groups ?? 0,
    outings: row?.outings ?? 0,
    polls: row?.polls ?? 0,
    favourites: row?.favourites ?? 0,
  };
}
