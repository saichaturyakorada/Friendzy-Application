import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';
import { FriendzyErrorMessage } from '@/components/ui/error-message';
import { FriendzyInput } from '@/components/ui/input';
import { SampleDataNote } from '@/components/ui/sample-data-note';
import { useAuth } from '@/context/auth-context';
import { listLocalGroups, type LocalGroup } from '@/lib/local-groups';
import { createLocalOuting, listLocalOutings, type LocalOuting } from '@/lib/local-outings';

const activities = [
  'Maya added a new poll: Weekend trip',
  'Arjun paid for the cinema tickets',
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const firstName = user?.fullName?.trim() || user?.email?.split('@')[0] || 'Friend';

  const [outings, setOutings] = useState<LocalOuting[]>([]);
  const [groups, setGroups] = useState<LocalGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [whenText, setWhenText] = useState('');
  const [notes, setNotes] = useState('');
  const [groupId, setGroupId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [savedOutings, savedGroups] = await Promise.all([
        listLocalOutings(),
        listLocalGroups(),
      ]);
      setOutings(savedOutings);
      setGroups(savedGroups);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load outings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSave() {
    setError(null);
    setSaving(true);

    try {
      const result = await createLocalOuting(title, whenText, notes, groupId);
      if (result.error) {
        setError(result.error);
        return;
      }

      setTitle('');
      setWhenText('');
      setNotes('');
      setGroupId(null);
      setShowForm(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <SampleDataNote text="Sample polls and activity only — your groups and outings are saved locally." />

        <Text style={styles.greeting}>Hi, {firstName}!</Text>
        <Text style={styles.subtitle}>Here's what's happening with your friends.</Text>

        <View style={styles.quickActions}>
          <View style={styles.quickAction}>
            <FriendzyButton
              label="New group"
              onPress={() => router.push('/groups')}
              variant="secondary"
              fullWidth
            />
          </View>
          <View style={styles.quickAction}>
            <FriendzyButton
              label={showForm ? 'Close form' : 'Plan outing'}
              onPress={() => {
                setShowForm((visible) => !visible);
                setError(null);
              }}
              variant="secondary"
              fullWidth
            />
          </View>
        </View>

        {showForm ? (
          <FriendzyCard style={styles.form}>
            <FriendzyInput
              label="Outing title"
              placeholder="e.g. Coffee walk"
              value={title}
              onChangeText={setTitle}
            />
            <FriendzyInput
              label="When"
              placeholder="e.g. Saturday, 9:00 AM"
              value={whenText}
              onChangeText={setWhenText}
              helper="Write it in your own words — no date picker yet."
            />
            <FriendzyInput
              label="Notes (optional)"
              placeholder="Anything your friends should know?"
              value={notes}
              onChangeText={setNotes}
            />
            {groups.length > 0 ? (
              <View style={styles.groupPicker}>
                <Text style={styles.pickerLabel}>Link a group (optional)</Text>
                <View style={styles.chipRow}>
                  {groups.map((group) => (
                    <FriendzyButton
                      key={group.id}
                      label={groupId === group.id ? `✓ ${group.name}` : group.name}
                      onPress={() => setGroupId((current) => (current === group.id ? null : group.id))}
                      variant={groupId === group.id ? 'primary' : 'ghost'}
                    />
                  ))}
                </View>
              </View>
            ) : (
              <Text style={styles.pickerHint}>Create a group first to link an outing to it.</Text>
            )}
            <FriendzyButton label="Save outing" onPress={handleSave} loading={saving} fullWidth />
          </FriendzyCard>
        ) : null}

        {error ? <FriendzyErrorMessage message={error} /> : null}
        {loading ? <ActivityIndicator color={FriendzyColors.primary} /> : null}

        <Text style={styles.sectionTitle}>Upcoming outings</Text>
        {!loading && outings.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>No outings yet. Use "Plan outing" above.</Text>
          </FriendzyCard>
        ) : null}
        {outings.map((outing) => (
          <FriendzyCard key={outing.id} style={styles.listCard}>
            <Text style={styles.itemTitle}>{outing.title}</Text>
            <Text style={styles.itemDetail}>{outing.whenText}</Text>
            {outing.groupName ? (
              <Text style={styles.outingGroup}>Group: {outing.groupName}</Text>
            ) : null}
            {outing.notes ? <Text style={styles.itemDetail}>{outing.notes}</Text> : null}
          </FriendzyCard>
        ))}

        <Text style={styles.sectionTitle}>Pending polls</Text>
        <FriendzyCard style={styles.listCard}>
          <Text style={styles.itemTitle}>Where should we go this weekend?</Text>
          <Text style={styles.itemDetail}>3 options · 4 of 6 friends voted</Text>
        </FriendzyCard>

        <Text style={styles.sectionTitle}>Recent activity</Text>
        {activities.map((activity) => (
          <FriendzyCard key={activity} style={styles.listCard}>
            <Text style={styles.itemDetail}>{activity}</Text>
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
  greeting: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    marginTop: FriendzySpacing.sm,
  },
  subtitle: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.bodyLarge,
  },
  quickActions: {
    flexDirection: 'row',
    gap: FriendzySpacing.md,
    marginTop: FriendzySpacing.sm,
  },
  quickAction: {
    flex: 1,
  },
  form: {
    gap: FriendzySpacing.lg,
  },
  groupPicker: {
    gap: FriendzySpacing.sm,
  },
  pickerLabel: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
  },
  pickerHint: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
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
  sectionTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
    marginTop: FriendzySpacing.lg,
  },
  listCard: {
    gap: FriendzySpacing.xs,
  },
  itemTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  itemDetail: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    lineHeight: 20,
  },
  outingGroup: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.caption,
  },
});
