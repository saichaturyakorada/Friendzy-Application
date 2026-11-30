import { randomUUID } from 'expo-crypto';

import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase, type LocalPollRow, type LocalVoteCountRow } from '@/lib/local-db';
import { isLocalGroupMember } from '@/lib/local-groups';

/**
 * Polls and votes are saved in SQLite for the signed-in local user. Each
 * account can vote only once per poll (enforced by a UNIQUE database rule).
 * This is device-only: there are no other voters and no live updates.
 */

export type LocalPoll = {
  id: string;
  question: string;
  options: string[];
  counts: number[];
  totalVotes: number;
  myVote: number | null;
  groupName: string | null;
  createdAt: string;
};

export type LocalPollResult = {
  error: string | null;
};

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

function parseOptions(json: string): string[] {
  try {
    const parsed: unknown = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/** Loads the current user's polls with vote counts and their own choice. */
export async function listLocalPolls(): Promise<LocalPoll[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const rows = await database.getAllAsync<LocalPollRow>(
    `SELECT p.*, g.name AS group_name
       FROM local_polls p
       LEFT JOIN local_groups g ON g.id = p.group_id
      WHERE p.owner_id = ?
          OR EXISTS (
            SELECT 1 FROM local_group_members m
            WHERE m.group_id = p.group_id AND m.user_id = ?
          )
      ORDER BY p.created_at DESC`,
    [user.id, user.id],
  );

  const polls: LocalPoll[] = [];
  for (const row of rows) {
    const options = parseOptions(row.options_json);
    const counts = new Array<number>(options.length).fill(0);
    const countRows = await database.getAllAsync<LocalVoteCountRow>(
      'SELECT option_index, COUNT(*) AS count FROM local_votes WHERE poll_id = ? GROUP BY option_index',
      [row.id],
    );
    for (const countRow of countRows) {
      if (countRow.option_index >= 0 && countRow.option_index < counts.length) {
        counts[countRow.option_index] = countRow.count;
      }
    }

    const myVoteRow = await database.getFirstAsync<{ option_index: number }>(
      'SELECT option_index FROM local_votes WHERE poll_id = ? AND voter_id = ?',
      [row.id, user.id],
    );

    polls.push({
      id: row.id,
      question: row.question,
      options,
      counts,
      totalVotes: counts.reduce((sum, count) => sum + count, 0),
      myVote: myVoteRow ? myVoteRow.option_index : null,
      groupName: row.group_name,
      createdAt: row.created_at,
    });
  }

  return polls;
}

/** Creates a poll with two to four options, optionally linked to a group. */
export async function createLocalPoll(
  question: string,
  options: string[],
  groupId: string | null = null,
): Promise<LocalPollResult> {
  const trimmedQuestion = question.trim();
  const cleanedOptions = options.map((option) => option.trim()).filter(Boolean);

  if (!trimmedQuestion) return { error: 'Please enter a poll question.' };
  if (cleanedOptions.length < 2) return { error: 'Please enter at least two options.' };

  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to create a poll.' };

  try {
    const database = await getDatabase();

    if (groupId && !(await isLocalGroupMember(groupId, user.id))) {
      return { error: 'That group was not found.' };
    }

    await database.runAsync(
      `INSERT INTO local_polls (id, owner_id, group_id, question, options_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        randomUUID(),
        user.id,
        groupId,
        trimmedQuestion,
        JSON.stringify(cleanedOptions),
        new Date().toISOString(),
      ],
    );
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Records the current user's vote. A second vote on the same poll is refused. */
export async function voteLocalPoll(pollId: string, optionIndex: number): Promise<LocalPollResult> {
  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to vote.' };

  try {
    const database = await getDatabase();
    const poll = await database.getFirstAsync<{ options_json: string }>(
      `SELECT options_json FROM local_polls AS p
        WHERE p.id = ?
          AND (p.owner_id = ? OR EXISTS (
            SELECT 1 FROM local_group_members m
            WHERE m.group_id = p.group_id AND m.user_id = ?
          ))`,
      [pollId, user.id, user.id],
    );
    if (!poll) return { error: 'That poll was not found.' };

    const options = parseOptions(poll.options_json);
    if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= options.length) {
      return { error: 'That option is not part of this poll.' };
    }

    const existing = await database.getFirstAsync<{ id: number }>(
      'SELECT id FROM local_votes WHERE poll_id = ? AND voter_id = ?',
      [pollId, user.id],
    );
    if (existing) return { error: 'You have already voted in this poll.' };

    await database.runAsync(
      'INSERT INTO local_votes (poll_id, voter_id, option_index, created_at) VALUES (?, ?, ?, ?)',
      [pollId, user.id, optionIndex, new Date().toISOString()],
    );
    return { error: null };
  } catch (caught) {
    const message = messageFromError(caught);
    return message.toLowerCase().includes('unique')
      ? { error: 'You have already voted in this poll.' }
      : { error: message };
  }
}
