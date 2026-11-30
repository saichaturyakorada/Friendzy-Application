import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';
import { FriendzyErrorMessage } from '@/components/ui/error-message';
import { FriendzyInput } from '@/components/ui/input';
import {
  createLocalGroup,
  deleteLocalGroup,
  joinLocalGroup,
  leaveLocalGroup,
  listLocalGroups,
  type LocalGroup,
} from '@/lib/local-groups';

type ConfirmAction = {
  groupId: string;
  groupName: string;
  kind: 'leave' | 'delete';
};

export default function GroupsScreen() {
  const router = useRouter();
  const [groups, setGroups] = useState<LocalGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<'create' | 'join' | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [busyGroupId, setBusyGroupId] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    try {
      setGroups(await listLocalGroups());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load groups.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  function toggleForm(next: 'create' | 'join') {
    setForm((current) => (current === next ? null : next));
    setName('');
    setDescription('');
    setJoinCode('');
    setError(null);
    setNotice(null);
  }

  async function handleCreate() {
    setError(null);
    setNotice(null);
    setSaving(true);

    try {
      const result = await createLocalGroup(name, description);
      if (result.error) {
        setError(result.error);
        return;
      }

      setName('');
      setDescription('');
      setForm(null);
      setNotice('Group created. Share its code so another account here can join.');
      await loadGroups();
    } finally {
      setSaving(false);
    }
  }

  async function handleJoin() {
    setError(null);
    setNotice(null);
    setSaving(true);

    try {
      const result = await joinLocalGroup(joinCode);
      if (result.error) {
        setError(result.error);
        return;
      }

      setJoinCode('');
      setForm(null);
      setNotice(`You joined "${result.joinedGroupName ?? 'the group'}".`);
      await loadGroups();
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy(code: string) {
    try {
      await Clipboard.setStringAsync(code);
      setCopiedCode(code);
    } catch {
      setError('Could not copy automatically. Select and copy the code instead.');
    }
  }

  async function handleLeave(group: LocalGroup) {
    setError(null);
    setNotice(null);
    setBusyGroupId(group.id);

    try {
      const result = await leaveLocalGroup(group.id);
      if (result.error) {
        setError(result.error);
        return;
      }

      setConfirm(null);
      setNotice(`You left "${group.name}". You need the code to rejoin.`);
      await loadGroups();
    } finally {
      setBusyGroupId(null);
    }
  }

  async function handleDelete(group: LocalGroup) {
    setError(null);
    setNotice(null);
    setBusyGroupId(group.id);

    try {
      const result = await deleteLocalGroup(group.id);
      if (result.error) {
        setError(result.error);
        return;
      }

      setConfirm(null);
      setNotice(`Deleted "${group.name}" and its group plans.`);
      await loadGroups();
    } finally {
      setBusyGroupId(null);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.localNote}>
          Codes work on this device. There is no sync between phones yet.
        </Text>

        <Text style={styles.title}>Your groups</Text>
        <View style={styles.actions}>
          <View style={styles.action}>
            <FriendzyButton
              label={form === 'create' ? 'Cancel' : 'Create a group'}
              onPress={() => toggleForm('create')}
              variant={form === 'create' ? 'secondary' : 'primary'}
              fullWidth
            />
          </View>
          <View style={styles.action}>
            <FriendzyButton
              label={form === 'join' ? 'Cancel' : 'Join with code'}
              onPress={() => toggleForm('join')}
              variant={form === 'join' ? 'secondary' : 'secondary'}
              fullWidth
            />
          </View>
        </View>

        <View style={styles.actions}>
          <View style={styles.action}>
            <FriendzyButton
              label="Split expense"
              onPress={() => router.push('/expenses')}
              variant="secondary"
              fullWidth
            />
          </View>
          <View style={styles.action}>
            <FriendzyButton
              label="My balances"
              onPress={() => router.push('/balances')}
              variant="secondary"
              fullWidth
            />
          </View>
        </View>

        {form === 'create' ? (
          <FriendzyCard style={styles.form}>
            <FriendzyInput
              label="Group name"
              placeholder="e.g. Weekend Crew"
              value={name}
              onChangeText={setName}
            />
            <FriendzyInput
              label="Description (optional)"
              placeholder="What is this group for?"
              value={description}
              onChangeText={setDescription}
            />
            <FriendzyButton label="Save group" onPress={handleCreate} loading={saving} fullWidth />
          </FriendzyCard>
        ) : null}

        {form === 'join' ? (
          <FriendzyCard style={styles.form}>
            <FriendzyInput
              label="Group code"
              placeholder="e.g. ABC234"
              value={joinCode}
              onChangeText={setJoinCode}
              autoCapitalize="characters"
              maxLength={6}
              helper="Ask the group creator for their 6-character code."
            />
            <FriendzyButton label="Join group" onPress={handleJoin} loading={saving} fullWidth />
          </FriendzyCard>
        ) : null}

        {error ? <FriendzyErrorMessage message={error} /> : null}
        {notice ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}
        {loading ? <ActivityIndicator color={FriendzyColors.primary} /> : null}

        {!loading && groups.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>No groups yet. Create one or join with a code above.</Text>
          </FriendzyCard>
        ) : null}

        {groups.map((group) => (
          <FriendzyCard key={group.id} style={styles.groupCard}>
            <View style={styles.groupHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{group.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.groupInfo}>
                <Text style={styles.groupName}>{group.name}</Text>
                <Text style={styles.groupDescription}>
                  {group.description || 'No description yet'}
                </Text>
              </View>
            </View>

            <View style={styles.codeRow}>
              <View style={styles.codeBox}>
                <Text style={styles.codeLabel}>Group code</Text>
                <Text style={styles.codeValue}>{group.joinCode}</Text>
              </View>
              <FriendzyButton
                label={copiedCode === group.joinCode ? 'Copied!' : 'Copy code'}
                onPress={() => handleCopy(group.joinCode)}
                variant="ghost"
              />
            </View>

            <Text style={styles.memberCount}>
              {group.memberCount} member{group.memberCount === 1 ? '' : 's'} ·{' '}
              {group.isOwner ? 'You created this group' : 'You joined with a code'}
            </Text>
            <Text style={styles.memberNames}>Members: {group.memberNames.join(', ')}</Text>

            {confirm?.groupId === group.id ? (
              <View style={styles.confirm}>
                <Text style={styles.confirmText}>
                  {confirm.kind === 'delete'
                    ? `Delete "${group.name}" and its outings/polls? This cannot be undone.`
                    : `Leave "${group.name}"? You need the code to rejoin.`}
                </Text>
                <View style={styles.confirmActions}>
                  <View style={styles.confirmAction}>
                    <FriendzyButton
                      label="Cancel"
                      onPress={() => setConfirm(null)}
                      variant="ghost"
                      fullWidth
                    />
                  </View>
                  <View style={styles.confirmAction}>
                    <FriendzyButton
                      label={confirm.kind === 'delete' ? 'Yes, delete' : 'Yes, leave'}
                      onPress={() =>
                        confirm.kind === 'delete' ? handleDelete(group) : handleLeave(group)
                      }
                      variant="danger"
                      loading={busyGroupId === group.id}
                      fullWidth
                    />
                  </View>
                </View>
              </View>
            ) : (
              <FriendzyButton
                label={group.isOwner ? 'Delete group' : 'Leave group'}
                onPress={() =>
                  setConfirm({
                    groupId: group.id,
                    groupName: group.name,
                    kind: group.isOwner ? 'delete' : 'leave',
                  })
                }
                variant="ghost"
                fullWidth
              />
            )}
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
  localNote: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    textAlign: 'center',
  },
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    marginTop: FriendzySpacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: FriendzySpacing.sm,
  },
  action: {
    flex: 1,
  },
  form: {
    gap: FriendzySpacing.lg,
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
    fontWeight: FriendzyFontWeight.medium,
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
  groupCard: {
    gap: FriendzySpacing.md,
    marginTop: FriendzySpacing.sm,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: FriendzySpacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: FriendzyRadius.md,
    backgroundColor: FriendzyColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.bold,
  },
  groupInfo: {
    flex: 1,
    gap: 2,
  },
  groupName: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  groupDescription: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: FriendzySpacing.md,
  },
  codeBox: {
    gap: 2,
  },
  codeLabel: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
  codeValue: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.bold,
    letterSpacing: 2,
  },
  memberCount: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.caption,
  },
  memberNames: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
  confirm: {
    gap: FriendzySpacing.md,
    padding: FriendzySpacing.md,
    borderRadius: FriendzyRadius.md,
    backgroundColor: FriendzyColors.surface,
    borderWidth: 1,
    borderColor: FriendzyColors.error,
  },
  confirmText: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.body,
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: FriendzySpacing.sm,
  },
  confirmAction: {
    flex: 1,
  },
});
