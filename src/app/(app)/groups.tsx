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
import { createLocalGroup, listLocalGroups, type LocalGroup } from '@/lib/local-groups';

export default function GroupsScreen() {
  const [groups, setGroups] = useState<LocalGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  async function handleCreate() {
    setError(null);
    setSaving(true);

    try {
      const result = await createLocalGroup(name, description);
      if (result.error) {
        setError(result.error);
        return;
      }

      setName('');
      setDescription('');
      setShowForm(false);
      await loadGroups();
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.localNote}>
          Groups are saved on this device only — no sync between phones yet.
        </Text>

        <Text style={styles.title}>Your groups</Text>
        <FriendzyButton
          label={showForm ? 'Cancel' : 'Create a group'}
          onPress={() => {
            setShowForm((visible) => !visible);
            setError(null);
          }}
          variant={showForm ? 'secondary' : 'primary'}
          fullWidth
        />

        {showForm ? (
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

        {error ? <FriendzyErrorMessage message={error} /> : null}
        {loading ? <ActivityIndicator color={FriendzyColors.primary} /> : null}

        {!loading && groups.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>No groups yet. Create your first one above.</Text>
          </FriendzyCard>
        ) : null}

        {groups.map((group) => (
          <FriendzyCard key={group.id} style={styles.groupCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{group.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.groupInfo}>
              <Text style={styles.groupName}>{group.name}</Text>
              <Text style={styles.groupDescription}>
                {group.description || 'No description yet'}
              </Text>
              <Text style={styles.memberCount}>1 member · on this device</Text>
            </View>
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
  form: {
    gap: FriendzySpacing.lg,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: FriendzySpacing.md,
    marginTop: FriendzySpacing.sm,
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
  memberCount: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.caption,
  },
});
