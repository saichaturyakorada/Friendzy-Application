import { randomUUID } from 'expo-crypto';

import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase } from '@/lib/local-db';

/**
 * Local-only group expense splitting. Every person can record what they paid
 * and what their share was; balances are calculated from those real amounts.
 * Money is stored as integer cents so the sums always reconcile exactly.
 */

export type ExpenseEntry = {
  userId: string;
  name: string;
  paid: number;
  share: number;
};

export type LocalExpense = {
  id: string;
  groupId: string;
  groupName: string;
  title: string;
  total: number;
  createdAt: string;
  entries: ExpenseEntry[];
};

export type ExpenseAmount = {
  userId: string;
  amount: number;
};

export type NewLocalExpense = {
  groupId: string;
  title: string;
  contributions: ExpenseAmount[];
  shares: ExpenseAmount[];
};

export type LocalExpenseResult = {
  error: string | null;
};

export type Settlement = {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
};

export type PersonalBalance = {
  /** What this user paid across all shared expenses. */
  contributed: number;
  /** What this user's share was. */
  owed: number;
  /** Positive means they are owed money, negative means they owe it. */
  net: number;
  settlements: Settlement[];
};

type ExpenseRow = {
  id: string;
  group_id: string;
  group_name: string;
  title: string;
  total_cents: number;
  created_at: string;
};

type EntryRow = {
  user_id: string;
  name: string;
  paid_cents: number;
  share_cents: number;
};

type NameRow = { id: string; name: string };

function messageFromError(value: unknown): string {
  return value instanceof Error ? value.message : 'Something went wrong. Please try again.';
}

/** Parses an amount field. Empty means zero; invalid text returns null. */
export function parseAmountToCents(value: string, allowEmpty = false): number | null {
  const normalized = value.trim().replace(/,/g, '');
  if (!normalized) return allowEmpty ? 0 : null;
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return null;
  if (!allowEmpty && amount === 0) return null;
  return Math.round(amount * 100);
}

/** Displays integer cents as a simple two-decimal amount. */
export function formatAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

/** Loads every expense the signed-in user can see, newest first. */
export async function listLocalExpenses(): Promise<LocalExpense[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const rows = await database.getAllAsync<ExpenseRow>(
    `SELECT expenses.*, groups.name AS group_name
       FROM local_expenses AS expenses
       INNER JOIN local_groups AS groups ON groups.id = expenses.group_id
       INNER JOIN local_group_members AS members
         ON members.group_id = expenses.group_id AND members.user_id = ?
      ORDER BY expenses.created_at DESC`,
    [user.id],
  );

  return Promise.all(
    rows.map(async (row) => {
      const entryRows = await database.getAllAsync<EntryRow>(
        `SELECT users.id AS user_id, users.name,
                COALESCE(paid.amount_cents, 0) AS paid_cents,
                COALESCE(shares.amount_cents, 0) AS share_cents
           FROM (
             SELECT user_id FROM local_expense_contributions WHERE expense_id = ?
             UNION
             SELECT user_id FROM local_expense_shares WHERE expense_id = ?
           ) AS people
           INNER JOIN local_users AS users ON users.id = people.user_id
           LEFT JOIN local_expense_contributions AS paid
             ON paid.expense_id = ? AND paid.user_id = people.user_id
           LEFT JOIN local_expense_shares AS shares
             ON shares.expense_id = ? AND shares.user_id = people.user_id
          ORDER BY users.name ASC`,
        [row.id, row.id, row.id, row.id],
      );

      return {
        id: row.id,
        groupId: row.group_id,
        groupName: row.group_name,
        title: row.title,
        total: row.total_cents,
        createdAt: row.created_at,
        entries: entryRows.map((entry) => ({
          userId: entry.user_id,
          name: entry.name,
          paid: entry.paid_cents,
          share: entry.share_cents,
        })),
      };
    }),
  );
}

/** Builds a simple "who pays whom" list from all expenses the user can see. */
export async function getPersonalBalance(): Promise<PersonalBalance> {
  const user = await getCurrentLocalUser();
  const empty: PersonalBalance = { contributed: 0, owed: 0, net: 0, settlements: [] };
  if (!user) return empty;

  const expenses = await listLocalExpenses();
  const database = await getDatabase();
  const members = await database.getAllAsync<NameRow>(
    `SELECT DISTINCT users.id, users.name
       FROM local_group_members AS mine
       JOIN local_group_members AS others ON others.group_id = mine.group_id
       JOIN local_users AS users ON users.id = others.user_id
      WHERE mine.user_id = ?`,
    [user.id],
  );
  const names = new Map(members.map((member) => [member.id, member.name]));
  names.set(user.id, user.fullName);

  const balances = new Map<string, number>();
  let contributed = 0;
  let owed = 0;

  for (const expense of expenses) {
    for (const entry of expense.entries) {
      balances.set(entry.userId, (balances.get(entry.userId) ?? 0) + entry.paid - entry.share);
      if (entry.userId === user.id) {
        contributed += entry.paid;
        owed += entry.share;
      }
    }
  }

  const creditors = [...balances.entries()]
    .filter(([, amount]) => amount > 0)
    .map(([id, amount]) => ({ id, amount }))
    .sort((a, b) => b.amount - a.amount);
  const debtors = [...balances.entries()]
    .filter(([, amount]) => amount < 0)
    .map(([id, amount]) => ({ id, amount: -amount }))
    .sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = Math.min(debtor.amount, creditor.amount);
    if (amount > 0) {
      settlements.push({
        fromId: debtor.id,
        fromName: names.get(debtor.id) ?? 'Someone',
        toId: creditor.id,
        toName: names.get(creditor.id) ?? 'Someone',
        amount,
      });
    }
    debtor.amount -= amount;
    creditor.amount -= amount;
    if (debtor.amount === 0) debtorIndex += 1;
    if (creditor.amount === 0) creditorIndex += 1;
  }

  const net = contributed - owed;
  return {
    contributed,
    owed,
    net,
    settlements: settlements.filter(
      (settlement) => settlement.fromId === user.id || settlement.toId === user.id,
    ),
  };
}

/** Records one expense with each person's contribution and share. */
export async function createLocalExpense(input: NewLocalExpense): Promise<LocalExpenseResult> {
  const title = input.title.trim();
  if (!title) return { error: 'Please enter what the expense was for.' };

  const contributions = dedupeAmounts(input.contributions);
  const shares = dedupeAmounts(input.shares);
  const contributed = sumAmounts(contributions);
  const shared = sumAmounts(shares);
  if (contributed <= 0) return { error: 'Enter at least one amount someone paid.' };
  if (shared !== contributed) {
    return { error: 'Shares must add up to the total paid. Use Split equally to fill them in.' };
  }

  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to split an expense.' };

  try {
    const database = await getDatabase();

    await database.withTransactionAsync(async () => {
      const membership = await database.getFirstAsync<{ group_id: string }>(
        'SELECT group_id FROM local_group_members WHERE group_id = ? AND user_id = ?',
        [input.groupId, user.id],
      );
      if (!membership) throw new Error('You are not a member of this group.');

      const memberIds = await database.getAllAsync<{ id: string }>(
        'SELECT user_id AS id FROM local_group_members WHERE group_id = ?',
        [input.groupId],
      );
      const validIds = new Set(memberIds.map((row) => row.id));
      if ([...contributions, ...shares].some((entry) => !validIds.has(entry.userId))) {
        throw new Error('Everyone on this expense must be in the group.');
      }

      const expenseId = randomUUID();
      await database.runAsync(
        `INSERT INTO local_expenses (id, group_id, title, total_cents, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [expenseId, input.groupId, title, contributed, new Date().toISOString()],
      );

      for (const entry of contributions) {
        await database.runAsync(
          `INSERT INTO local_expense_contributions (expense_id, user_id, amount_cents)
           VALUES (?, ?, ?)`,
          [expenseId, entry.userId, entry.amount],
        );
      }
      for (const entry of shares) {
        await database.runAsync(
          `INSERT INTO local_expense_shares (expense_id, user_id, amount_cents)
           VALUES (?, ?, ?)`,
          [expenseId, entry.userId, entry.amount],
        );
      }
    });

    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

/** Deletes an expense the signed-in user recorded. */
export async function deleteLocalExpense(expenseId: string): Promise<LocalExpenseResult> {
  const user = await getCurrentLocalUser();
  if (!user) return { error: 'Please log in to delete an expense.' };

  try {
    const database = await getDatabase();
    await database.withTransactionAsync(async () => {
      const expense = await database.getFirstAsync<{ id: string }>(
        `SELECT expenses.id
           FROM local_expenses AS expenses
           INNER JOIN local_group_members AS members
             ON members.group_id = expenses.group_id AND members.user_id = ?
          WHERE expenses.id = ?`,
        [user.id, expenseId],
      );
      if (!expense) throw new Error('You are not a member of this group.');

      await database.runAsync(
        'DELETE FROM local_expense_contributions WHERE expense_id = ?',
        [expenseId],
      );
      await database.runAsync('DELETE FROM local_expense_shares WHERE expense_id = ?', [expenseId]);
      await database.runAsync('DELETE FROM local_expenses WHERE id = ?', [expenseId]);
    });
    return { error: null };
  } catch (caught) {
    return { error: messageFromError(caught) };
  }
}

function dedupeAmounts(entries: ExpenseAmount[]): ExpenseAmount[] {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    if (entry.amount <= 0) continue;
    totals.set(entry.userId, (totals.get(entry.userId) ?? 0) + entry.amount);
  }
  return [...totals.entries()].map(([userId, amount]) => ({ userId, amount }));
}

function sumAmounts(entries: ExpenseAmount[]): number {
  return entries.reduce((total, entry) => total + entry.amount, 0);
}
