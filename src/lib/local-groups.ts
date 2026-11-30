import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase, makeUniqueJoinCode, type LocalGroupRow } from '@/lib/local-db';

/**
 * Local groups are stored in SQLite and belong to the signed-in local user.
 * Every group gets a short join code. Another account on this same device can
 * use that code to join. There is no server, so a code cannot work across
 * different phones or browsers — each device has its own separate database.
 */

/** Friendly codes skip 0/O/1/I so they are easy to read out loud. */
const JOIN_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;

export type LocalGroup = {
  id: string;
  name: string;
  description: string;
  joinCode: string;
  createdAt: string;
  isOwner: boolean;
  memberCount: number;
  memberNames: string[];
};

export type LocalGroupResult = {
  error: string | null;
  /** Set after a successful join, so the screen can show a friendly note. */
  joinedGroupName?: string;
};

type GroupWithOwnerRow = LocalGroupRow & { is_owner: number };

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

export type GroupMember = { id: string; name: string };

async function queryMembers(database: SQLiteDatabase, groupId: string): Promise<GroupMember[]> {
  const rows = await database.getAllAsync<{ id: string; name: string }>(
    `SELECT users.id, users.name
       FROM local_group_members AS members
       INNER JOIN local_users AS users ON users.id = members.user_id
      WHERE members.group_id = ?
      ORDER BY members.joined_at ASC`,
    [groupId],
  );
  return rows.map((row) => ({ id: row.id, name: row.name }));
}

/** Names and ids of everyone in a group, in join order. */
export async function listLocalGroupMembers(groupId: string): Promise<GroupMember[]> {
  return queryMembers(await getDatabase(), groupId);
}

async function getMemberNames(database: SQLiteDatabase, groupId: string): Promise<string[]> {
  return (await queryMembers(database, groupId)).map((member) => member.name);
}

/** Loads the current user's groups (created or joined), newest first. */
export async function listLocalGroups(): Promise<LocalGroup[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const rows = await database.getAllAsync<GroupWithOwnerRow>(
    `SELECT groups.*, CASE WHEN groups.owner_id = ? THEN 1 ELSE 0 END AS is_owner
       FROM local_groups AS groups
       INNER JOIN local_group_members AS members ON members.group_id = groups.id
      WHERE members.user_id = ?
      ORDER BY groups.created_at DESC`,
    [user.id, user.id],
  );

  return Promise.all(
    rows.map(async (row) => {
      const memberNames = await getMemberNames(database, row.id);
      return {
        id: row.id,
        name: row.name,
        description: row.description,
        joinCode: row.join_code,
        createdAt: row.created_at,
        isOwner: row.is_owner === 1,
        memberCount: memberNames.length,
        memberNames,
      };
    }),
  );
}

/** Creates one group for the current user with a fresh, unique join code. */
export async function createLocalGroup(name: string, description: string): Promise<LocalGroupResult> {
  const trimmedName = name.trim();

  if (!trimmedName) return { error: 'Please enter a group name.' };

  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to create a group.' };

  try {
    const database = await getDatabase();
    const id = randomUUID();
    const joinCode = await makeUniqueJoinCode(database);

    await database.runAsync(
      `INSERT INTO local_groups (id, owner_id, name, description, join_code, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, user.id, trimmedName, description.trim(), joinCode, new Date().toISOString()],
    );

    // The creator is always the first member.
    await database.runAsync(
      'INSERT INTO local_group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)',
      [id, user.id, new Date().toISOString()],
    );

    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Adds the current user to the group that owns this join code. */
export async function joinLocalGroup(rawCode: string): Promise<LocalGroupResult> {
  const code = rawCode.trim().toUpperCase();

  if (!JOIN_CODE_PATTERN.test(code)) {
    return { error: 'Enter the 6-character code shown in the group.' };
  }

  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to join a group.' };

  try {
    const database = await getDatabase();
    const group = await database.getFirstAsync<{ id: string; name: string }>(
      'SELECT id, name FROM local_groups WHERE join_code = ?',
      [code],
    );
    if (!group) return { error: 'No group found with that code. Check the code and try again.' };

    const alreadyMember = await database.getFirstAsync<{ group_id: string }>(
      'SELECT group_id FROM local_group_members WHERE group_id = ? AND user_id = ?',
      [group.id, user.id],
    );
    if (alreadyMember) return { error: 'You are already in this group.' };

    await database.runAsync(
      'INSERT INTO local_group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)',
      [group.id, user.id, new Date().toISOString()],
    );

    return { error: null, joinedGroupName: group.name };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Removes the current user from a group they joined. Owners must delete it instead. */
export async function leaveLocalGroup(groupId: string): Promise<LocalGroupResult> {
  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to leave a group.' };

  try {
    const database = await getDatabase();
    const group = await database.getFirstAsync<{ owner_id: string }>(
      'SELECT owner_id FROM local_groups WHERE id = ?',
      [groupId],
    );
    if (!group) return { error: 'That group was not found.' };
    if (group.owner_id === user.id) {
      return { error: 'You created this group. Delete it instead of leaving.' };
    }

    const membership = await database.getFirstAsync<{ group_id: string }>(
      'SELECT group_id FROM local_group_members WHERE group_id = ? AND user_id = ?',
      [groupId, user.id],
    );
    if (!membership) return { error: 'You are not in this group.' };

    await database.runAsync(
      'DELETE FROM local_group_members WHERE group_id = ? AND user_id = ?',
      [groupId, user.id],
    );
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Deletes a group and everything linked to it. Only the creator can do this. */
export async function deleteLocalGroup(groupId: string): Promise<LocalGroupResult> {
  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to delete a group.' };

  try {
    const database = await getDatabase();

    await database.withTransactionAsync(async () => {
      const group = await database.getFirstAsync<{ owner_id: string }>(
        'SELECT owner_id FROM local_groups WHERE id = ?',
        [groupId],
      );
      if (!group) throw new Error('That group was not found.');
      if (group.owner_id !== user.id) {
        throw new Error('Only the group creator can delete this group.');
      }

      // Remove votes and group plans first, then the group itself. Personal
      // outings and polls with no group remain untouched.
      await database.runAsync(
        'DELETE FROM local_votes WHERE poll_id IN (SELECT id FROM local_polls WHERE group_id = ?)',
        [groupId],
      );
      await database.runAsync('DELETE FROM local_polls WHERE group_id = ?', [groupId]);
      await database.runAsync('DELETE FROM local_outings WHERE group_id = ?', [groupId]);
      await database.runAsync(
        'DELETE FROM local_expense_contributions WHERE expense_id IN (SELECT id FROM local_expenses WHERE group_id = ?)',
        [groupId],
      );
      await database.runAsync(
        'DELETE FROM local_expense_shares WHERE expense_id IN (SELECT id FROM local_expenses WHERE group_id = ?)',
        [groupId],
      );
      await database.runAsync('DELETE FROM local_expenses WHERE group_id = ?', [groupId]);
      await database.runAsync('DELETE FROM local_group_members WHERE group_id = ?', [groupId]);
      await database.runAsync('DELETE FROM local_groups WHERE id = ?', [groupId]);
    });

    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** True when the user can use this group for outings, polls and invites. */
export async function isLocalGroupMember(groupId: string, userId: string): Promise<boolean> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ group_id: string }>(
    'SELECT group_id FROM local_group_members WHERE group_id = ? AND user_id = ?',
    [groupId, userId],
  );
  return row !== null;
}
