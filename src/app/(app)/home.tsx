import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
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
import { useAuth } from '@/context/auth-context';
import { listLocalActivity, type ActivityItem } from '@/lib/local-activity';
import { listLocalGroups, type LocalGroup } from '@/lib/local-groups';
import { createLocalOuting, listLocalOutings, type LocalOuting } from '@/lib/local-outings';
import { createLocalPoll, listLocalPolls, voteLocalPoll, type LocalPoll } from '@/lib/local-polls';

/** Turns a saved timestamp into a short, readable date and time. */
function formatActivityTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const firstName = user?.fullName?.trim() || user?.email?.split('@')[0] || 'Friend';

  const [outings, setOutings] = useState<LocalOuting[]>([]);
  const [polls, setPolls] = useState<LocalPoll[]>([]);
  const [groups, setGroups] = useState<LocalGroup[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showOutingForm, setShowOutingForm] = useState(false);
  const [title, setTitle] = useState('');
  const [whenText, setWhenText] = useState('');
  const [notes, setNotes] = useState('');
  const [outingGroupId, setOutingGroupId] = useState<string | null>(null);
  const [savingOuting, setSavingOuting] = useState(false);

  const [showPollForm, setShowPollForm] = useState(false);
  const [question, setQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '', '']);
  const [pollGroupId, setPollGroupId] = useState<string | null>(null);
  const [savingPoll, setSavingPoll] = useState(false);
  const [votingId, setVotingId] = useState<string | null>(null);
  // Blocks a second tap while the first vote is being saved.
  const voteLock = useRef(false);

  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [savedOutings, savedPolls, savedGroups, savedActivity] = await Promise.all([
        listLocalOutings(),
        listLocalPolls(),
        listLocalGroups(),
        listLocalActivity(),
      ]);
      setOutings(savedOutings);
      setPolls(savedPolls);
      setGroups(savedGroups);
      setActivity(savedActivity);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load your data.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Reload every time Home comes into view, so saves made on the Groups or
  // Explore tabs show up in the activity feed straight away.
  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData]),
  );

  async function handleSaveOuting() {
    setError(null);
    setSavingOuting(true);
    try {
      const result = await createLocalOuting(title, whenText, notes, outingGroupId);
      if (result.error) {
        setError(result.error);
        return;
      }
      setTitle('');
      setWhenText('');
      setNotes('');
      setOutingGroupId(null);
      setShowOutingForm(false);
      await loadData();
    } finally {
      setSavingOuting(false);
    }
  }

  async function handleSavePoll() {
    setError(null);
    setSavingPoll(true);
    try {
      const result = await createLocalPoll(question, pollOptions, pollGroupId);
      if (result.error) {
        setError(result.error);
        return;
      }
      setQuestion('');
      setPollOptions(['', '', '']);
      setPollGroupId(null);
      setShowPollForm(false);
      await loadData();
    } finally {
      setSavingPoll(false);
    }
  }

  async function handleVote(pollId: string, optionIndex: number) {
    if (voteLock.current) return;
    voteLock.current = true;
    setError(null);
    setVotingId(pollId);
    try {
      const result = await voteLocalPoll(pollId, optionIndex);
      if (result.error) {
        setError(result.error);
        return;
      }
      await loadData();
    } finally {
      voteLock.current = false;
      setVotingId(null);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.greeting}>Hi, {firstName}!</Text>
        <Text style={styles.subtitle}>
          Everything below comes from what you saved on this device.
        </Text>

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
              label={showOutingForm ? 'Close' : 'Plan outing'}
              onPress={() => {
                setShowOutingForm((visible) => !visible);
                setShowPollForm(false);
                setError(null);
              }}
              variant="secondary"
              fullWidth
            />
          </View>
          <View style={styles.quickAction}>
            <FriendzyButton
              label={showPollForm ? 'Close' : 'New poll'}
              onPress={() => {
                setShowPollForm((visible) => !visible);
                setShowOutingForm(false);
                setError(null);
              }}
              variant="secondary"
              fullWidth
            />
          </View>
          <View style={styles.quickAction}>
            <FriendzyButton
              label="Split expense"
              onPress={() => router.push('/expenses')}
              variant="secondary"
              fullWidth
            />
          </View>
          <View style={styles.quickAction}>
            <FriendzyButton
              label="My balances"
              onPress={() => router.push('/balances')}
              variant="secondary"
              fullWidth
            />
          </View>
        </View>

        {showOutingForm ? (
          <FriendzyCard style={styles.form}>
            <Text style={styles.formTitle}>Plan an outing</Text>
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
                      label={outingGroupId === group.id ? `✓ ${group.name}` : group.name}
                      onPress={() =>
                        setOutingGroupId((current) => (current === group.id ? null : group.id))
                      }
                      variant={outingGroupId === group.id ? 'primary' : 'ghost'}
                    />
                  ))}
                </View>
              </View>
            ) : (
              <Text style={styles.pickerHint}>Create or join a group first to link an outing to it.</Text>
            )}
            <FriendzyButton
              label="Save outing"
              onPress={handleSaveOuting}
              loading={savingOuting}
              fullWidth
            />
          </FriendzyCard>
        ) : null}

        {showPollForm ? (
          <FriendzyCard style={styles.form}>
            <Text style={styles.formTitle}>Create a poll</Text>
            <FriendzyInput
              label="Question"
              placeholder="e.g. Where should we go?"
              value={question}
              onChangeText={setQuestion}
            />
            {pollOptions.map((option, index) => (
              <FriendzyInput
                key={index}
                label={`Option ${index + 1}${index === 2 ? ' (optional)' : ''}`}
                placeholder="Type an answer"
                value={option}
                onChangeText={(value) =>
                  setPollOptions((current) => current.map((item, i) => (i === index ? value : item)))
                }
              />
            ))}
            {groups.length > 0 ? (
              <View style={styles.groupPicker}>
                <Text style={styles.pickerLabel}>Link a group (optional)</Text>
                <View style={styles.chipRow}>
                  {groups.map((group) => (
                    <FriendzyButton
                      key={group.id}
                      label={pollGroupId === group.id ? `✓ ${group.name}` : group.name}
                      onPress={() =>
                        setPollGroupId((current) => (current === group.id ? null : group.id))
                      }
                      variant={pollGroupId === group.id ? 'primary' : 'ghost'}
                    />
                  ))}
                </View>
              </View>
            ) : null}
            <FriendzyButton
              label="Save poll"
              onPress={handleSavePoll}
              loading={savingPoll}
              fullWidth
            />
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

        <Text style={styles.sectionTitle}>Polls</Text>
        {!loading && polls.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>No polls yet. Use "New poll" above.</Text>
          </FriendzyCard>
        ) : null}
        {polls.map((poll) => (
          <FriendzyCard key={poll.id} style={styles.listCard}>
            <Text style={styles.itemTitle}>{poll.question}</Text>
            {poll.groupName ? <Text style={styles.outingGroup}>Group: {poll.groupName}</Text> : null}
            {poll.options.map((option, index) => (
              <FriendzyButton
                key={index}
                label={`${option} · ${poll.counts[index]} vote${poll.counts[index] === 1 ? '' : 's'}`}
                onPress={() => handleVote(poll.id, index)}
                variant={poll.myVote === index ? 'primary' : 'ghost'}
                loading={votingId === poll.id}
                fullWidth
              />
            ))}
            <Text style={styles.pollMeta}>
              {poll.totalVotes} total · one vote per local account
            </Text>
          </FriendzyCard>
        ))}

        <Text style={styles.sectionTitle}>Recent activity</Text>
        {!loading && activity.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>
              Nothing here yet. Create a group, plan an outing or make a poll.
            </Text>
          </FriendzyCard>
        ) : null}
        {activity.map((item) => (
          <FriendzyCard key={item.id} style={styles.listCard}>
            <Text style={styles.itemDetail}>{item.text}</Text>
            <Text style={styles.pollMeta}>{formatActivityTime(item.occurredAt)}</Text>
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
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
    marginTop: FriendzySpacing.sm,
  },
  quickAction: {
    flexGrow: 1,
    flexBasis: '48%',
  },
  form: {
    gap: FriendzySpacing.lg,
  },
  formTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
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
    gap: FriendzySpacing.sm,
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
  pollMeta: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
});
