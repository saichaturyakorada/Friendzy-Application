import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase } from '@/lib/local-db';
import { PLACE_IDEAS } from '@/lib/local-places';

/**
 * Builds the Home activity feed from real rows already saved on this device.
 * Nothing is invented here: each line comes from an action the user performed.
 */

export type ActivityItem = {
  id: string;
  text: string;
  occurredAt: string;
};

type NamedRow = { name: string; created_at: string };
type TitledRow = { title: string; created_at: string };
type QuestionRow = { question: string; created_at: string };
type PlaceRow = { place_id: string; created_at: string };

/** Returns the newest actions for the signed-in user, newest first. */
export async function listLocalActivity(limit = 8): Promise<ActivityItem[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const [groups, outings, polls, votes, favourites, expenses] = await Promise.all([
    database.getAllAsync<NamedRow>(
      'SELECT name, created_at FROM local_groups WHERE owner_id = ?',
      [user.id],
    ),
    database.getAllAsync<TitledRow>(
      'SELECT title, created_at FROM local_outings WHERE owner_id = ?',
      [user.id],
    ),
    database.getAllAsync<QuestionRow>(
      'SELECT question, created_at FROM local_polls WHERE owner_id = ?',
      [user.id],
    ),
    database.getAllAsync<QuestionRow>(
      `SELECT p.question, v.created_at
         FROM local_votes v
         JOIN local_polls p ON p.id = v.poll_id
        WHERE v.voter_id = ?`,
      [user.id],
    ),
    database.getAllAsync<PlaceRow>(
      'SELECT place_id, created_at FROM local_place_favourites WHERE user_id = ?',
      [user.id],
    ),
    database.getAllAsync<QuestionRow>(
      `SELECT expenses.title AS question, expenses.created_at
         FROM local_expenses AS expenses
         INNER JOIN local_group_members AS members
           ON members.group_id = expenses.group_id AND members.user_id = ?`,
      [user.id],
    ),
  ]);

  const items: ActivityItem[] = [
    ...groups.map((row, index) => ({
      id: `group-${index}-${row.created_at}`,
      text: `Created group "${row.name}"`,
      occurredAt: row.created_at,
    })),
    ...outings.map((row, index) => ({
      id: `outing-${index}-${row.created_at}`,
      text: `Planned outing "${row.title}"`,
      occurredAt: row.created_at,
    })),
    ...polls.map((row, index) => ({
      id: `poll-${index}-${row.created_at}`,
      text: `Created poll "${row.question}"`,
      occurredAt: row.created_at,
    })),
    ...votes.map((row, index) => ({
      id: `vote-${index}-${row.created_at}`,
      text: `Voted in "${row.question}"`,
      occurredAt: row.created_at,
    })),
    ...favourites.map((row, index) => {
      const place = PLACE_IDEAS.find((idea) => idea.id === row.place_id);
      return {
        id: `place-${index}-${row.created_at}`,
        text: `Saved "${place?.name ?? 'a place idea'}"`,
        occurredAt: row.created_at,
      };
    }),
    ...expenses.map((row, index) => ({
      id: `expense-${index}-${row.created_at}`,
      text: `Split expense "${row.question}"`,
      occurredAt: row.created_at,
    })),
  ];

  return items.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).slice(0, limit);
}
