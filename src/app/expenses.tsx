import { Redirect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';
import { FriendzyErrorMessage } from '@/components/ui/error-message';
import { FriendzyInput } from '@/components/ui/input';
import { useAuth } from '@/context/auth-context';
import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import {
  createLocalExpense,
  deleteLocalExpense,
  formatAmount,
  listLocalExpenses,
  parseAmountToCents,
  type LocalExpense,
} from '@/lib/local-expenses';
import { listLocalGroupMembers, listLocalGroups, type GroupMember, type LocalGroup } from '@/lib/local-groups';

export default function ExpensesScreen() {
  const router = useRouter();
  const { loading: authLoading, user } = useAuth();
  const [groups, setGroups] = useState<LocalGroup[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [expenses, setExpenses] = useState<LocalExpense[]>([]);
  const [title, setTitle] = useState('');
  const [paid, setPaid] = useState<Record<string, string>>({});
  const [shares, setShares] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadExpenses = useCallback(async () => {
    setExpenses(await listLocalExpenses());
  }, []);

  const selectGroup = useCallback(async (groupId: string) => {
    setSelectedGroupId(groupId);
    setMembers(await listLocalGroupMembers(groupId));
    setPaid({});
    setShares({});
    setError(null);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const nextGroups = await listLocalGroups();
        await loadExpenses();
        if (active) {
          setGroups(nextGroups);
          if (nextGroups.length > 0) await selectGroup(nextGroups[0].id);
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : 'Could not load expenses.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadExpenses, selectGroup]);

  const totalPaid = members.reduce(
    (sum, member) => sum + (parseAmountToCents(paid[member.id] ?? '', true) ?? 0),
    0,
  );
  const totalShare = members.reduce(
    (sum, member) => sum + (parseAmountToCents(shares[member.id] ?? '', true) ?? 0),
    0,
  );

  function splitEqually() {
    const count = members.length;
    if (count === 0) return;
    const base = Math.floor(totalPaid / count);
    const remainder = totalPaid % count;
    const next: Record<string, string> = {};
    members.forEach((member, index) => {
      next[member.id] = formatAmount(base + (index < remainder ? 1 : 0));
    });
    setShares(next);
    setError(null);
  }

  async function handleSave() {
    if (!selectedGroupId) return;
    setError(null);
    setNotice(null);
    setSaving(true);

    try {
      const contributions = members.map((member) => ({
        userId: member.id,
        amount: parseAmountToCents(paid[member.id] ?? '', true) ?? -1,
      }));
      const shareAmounts = members.map((member) => ({
        userId: member.id,
        amount: parseAmountToCents(shares[member.id] ?? '', true) ?? -1,
      }));
      const result = await createLocalExpense({
        groupId: selectedGroupId,
        title,
        contributions,
        shares: shareAmounts,
      });
      if (result.error) {
        setError(result.error);
        return;
      }

      setTitle('');
      setPaid({});
      setShares({});
      setNotice('Expense saved. Check My balances to see who pays whom.');
      await loadExpenses();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(expenseId: string) {
    setError(null);
    setNotice(null);
    const result = await deleteLocalExpense(expenseId);
    if (result.error) {
      setError(result.error);
      return;
    }
    setNotice('Expense removed.');
    await loadExpenses();
  }

  if (authLoading) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FriendzyButton
          label="← Back to Home"
          onPress={() => router.push('/home')}
          variant="ghost"
          fullWidth
        />
        <Text style={styles.title}>Split an expense</Text>
        <Text style={styles.subtitle}>
          Enter what each person paid, then split the total. Everything stays on this device.
        </Text>

        {loading ? <ActivityIndicator color={FriendzyColors.primary} /> : null}

        {!loading && groups.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>Create or join a group before splitting an expense.</Text>
          </FriendzyCard>
        ) : null}

        {groups.length > 0 ? (
          <FriendzyCard style={styles.form}>
            <Text style={styles.formTitle}>Group</Text>
            <View style={styles.chipRow}>
              {groups.map((group) => (
                <View key={group.id} style={styles.chip}>
                  <FriendzyButton
                    label={group.name}
                    onPress={() => void selectGroup(group.id)}
                    variant={selectedGroupId === group.id ? 'primary' : 'ghost'}
                  />
                </View>
              ))}
            </View>

            <FriendzyInput
              label="What was it for?"
              placeholder="e.g. Dinner"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.formTitle}>Who paid and how much?</Text>
            {members.map((member) => (
              <View key={member.id} style={styles.memberRow}>
                <Text style={styles.memberName}>
                  {member.name}
                  {member.id === user?.id ? ' (you)' : ''}
                </Text>
                <View style={styles.memberFields}>
                  <View style={styles.field}>
                    <FriendzyInput
                      label="Paid"
                      placeholder="0.00"
                      value={paid[member.id] ?? ''}
                      onChangeText={(value) =>
                        setPaid((current) => ({ ...current, [member.id]: value }))
                      }
                      keyboardType="decimal-pad"
                    />
                  </View>
                  <View style={styles.field}>
                    <FriendzyInput
                      label="Share"
                      placeholder="0.00"
                      value={shares[member.id] ?? ''}
                      onChangeText={(value) =>
                        setShares((current) => ({ ...current, [member.id]: value }))
                      }
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>
              </View>
            ))}

            <View style={styles.totals}>
              <Text style={styles.totalText}>Total paid: {formatAmount(totalPaid)}</Text>
              <Text
                style={[
                  styles.totalText,
                  totalPaid !== totalShare ? styles.mismatch : styles.match,
                ]}>
                Total shares: {formatAmount(totalShare)}
              </Text>
            </View>

            <FriendzyButton label="Split equally" onPress={splitEqually} variant="secondary" fullWidth />
            <FriendzyButton
              label="Save expense"
              onPress={handleSave}
              loading={saving}
              disabled={members.length === 0}
              fullWidth
            />
          </FriendzyCard>
        ) : null}

        {error ? <FriendzyErrorMessage message={error} /> : null}
        {notice ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Saved expenses</Text>
        {!loading && expenses.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>No expenses saved yet.</Text>
          </FriendzyCard>
        ) : null}

        {expenses.map((expense) => (
          <FriendzyCard key={expense.id} style={styles.expenseCard}>
            <Text style={styles.expenseTitle}>{expense.title}</Text>
            <Text style={styles.expenseMeta}>
              {expense.groupName} · {formatAmount(expense.total)}
            </Text>
            {expense.entries.map((entry) => (
              <Text key={entry.userId} style={styles.entry}>
                {entry.name}: paid {formatAmount(entry.paid)} · share {formatAmount(entry.share)}
              </Text>
            ))}
            <FriendzyButton
              label="Remove expense"
              onPress={() => void handleDelete(expense.id)}
              variant="ghost"
              fullWidth
            />
          </FriendzyCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FriendzyColors.background,
  },
  content: {
    padding: FriendzySpacing.lg,
    gap: FriendzySpacing.md,
  },
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    marginTop: FriendzySpacing.sm,
  },
  subtitle: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    lineHeight: 20,
  },
  form: {
    gap: FriendzySpacing.md,
  },
  formTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
  },
  chip: {
    maxWidth: '48%',
  },
  memberRow: {
    gap: FriendzySpacing.sm,
    paddingVertical: FriendzySpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: FriendzyColors.border,
  },
  memberName: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.medium,
  },
  memberFields: {
    flexDirection: 'row',
    gap: FriendzySpacing.sm,
  },
  field: {
    flex: 1,
  },
  totals: {
    gap: 2,
  },
  totalText: {
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
  },
  match: {
    color: FriendzyColors.success,
  },
  mismatch: {
    color: FriendzyColors.error,
  },
  notice: {
    padding: FriendzySpacing.md,
    borderRadius: FriendzyRadius.md,
    backgroundColor: FriendzyColors.surface,
    borderWidth: 1,
    borderColor: FriendzyColors.success,
  },
  noticeText: {
    color: FriendzyColors.success,
    fontSize: FriendzyFontSize.body,
  },
  sectionTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
    marginTop: FriendzySpacing.lg,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: FriendzySpacing.lg,
  },
  emptyText: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
  },
  expenseCard: {
    gap: FriendzySpacing.sm,
  },
  expenseTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  expenseMeta: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.caption,
  },
  entry: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
  },
});
