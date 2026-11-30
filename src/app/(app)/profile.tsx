import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { useAuth } from '@/context/auth-context';
import { getLocalStats, type LocalStats } from '@/lib/local-profile';

const EMPTY_STATS: LocalStats = { groups: 0, outings: 0, polls: 0, favourites: 0 };

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut, updateProfile } = useAuth();
  const [stats, setStats] = useState<LocalStats>(EMPTY_STATS);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const loadStats = useCallback(async () => {
    if (!user) return;
    try {
      setStats(await getLocalStats(user.id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load your counts.');
    }
  }, [user]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const displayName = user?.fullName?.trim() || user?.email?.split('@')[0] || 'Friend';
  const displayEmail = user?.email || 'Not available';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  let memberSince = 'this device';
  if (user?.createdAt) {
    const date = new Date(user.createdAt);
    if (!Number.isNaN(date.getTime())) memberSince = date.toLocaleDateString();
  }

  async function handleSaveName() {
    setError(null);

    if (!newName.trim()) {
      setError('Please enter your name.');
      return;
    }

    setSavingName(true);
    try {
      const result = await updateProfile(newName);
      if (result.error) {
        setError(result.error);
        return;
      }
      setEditing(false);
    } finally {
      setSavingName(false);
    }
  }

  async function handleSignOut() {
    setError(null);
    setSigningOut(true);

    try {
      const result = await signOut();
      if (result.error) {
        setError(result.error);
        return;
      }
      router.replace('/login');
    } finally {
      setSigningOut(false);
    }
  }

  const cards = [
    { label: 'Groups', value: stats.groups },
    { label: 'Outings', value: stats.outings },
    { label: 'Polls', value: stats.polls },
    { label: 'Saved places', value: stats.favourites },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.backendStatus}>Local device account — your data stays on this device</Text>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.email}>{displayEmail}</Text>

        <View style={styles.stats}>
          {cards.map((card) => (
            <FriendzyCard key={card.label} style={styles.statCard}>
              <Text style={styles.statValue}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </FriendzyCard>
          ))}
        </View>

        {error ? <FriendzyErrorMessage message={error} /> : null}

        {editing ? (
          <FriendzyCard style={styles.panel}>
            <FriendzyInput
              label="Display name"
              placeholder="Your name"
              value={newName}
              onChangeText={setNewName}
            />
            <View style={styles.row}>
              <FriendzyButton
                label="Save name"
                onPress={handleSaveName}
                loading={savingName}
                variant="primary"
              />
              <FriendzyButton
                label="Cancel"
                onPress={() => {
                  setEditing(false);
                  setError(null);
                }}
                variant="ghost"
              />
            </View>
          </FriendzyCard>
        ) : (
          <FriendzyButton
            label="Edit profile"
            onPress={() => {
              setNewName(displayName);
              setEditing(true);
              setShowSettings(false);
            }}
            variant="secondary"
            fullWidth
          />
        )}

        <FriendzyButton
          label={showSettings ? 'Hide settings' : 'Settings'}
          onPress={() => {
            setShowSettings((visible) => !visible);
            setEditing(false);
            setError(null);
          }}
          variant="secondary"
          fullWidth
        />

        {showSettings ? (
          <FriendzyCard style={styles.panel}>
            <Text style={styles.panelTitle}>About this app</Text>
            <Text style={styles.panelText}>• FRIENDZY is local-only. Nothing is uploaded.</Text>
            <Text style={styles.panelText}>• Your account was created here on {memberSince}.</Text>
            <Text style={styles.panelText}>
              • Internet is used only for OpenStreetMap tiles and place search.
            </Text>
            <Text style={styles.panelText}>
              • You can clear saved game prompts on the Games tab.
            </Text>
          </FriendzyCard>
        ) : null}

        <FriendzyButton
          label="Log out"
          onPress={handleSignOut}
          variant="ghost"
          loading={signingOut}
          fullWidth
        />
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
  avatar: {
    width: 88,
    height: 88,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: FriendzyRadius.xl,
    backgroundColor: FriendzyColors.primary,
    marginTop: FriendzySpacing.sm,
  },
  avatarText: {
    color: FriendzyColors.white,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.bold,
  },
  name: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
  },
  email: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
  },
  backendStatus: {
    color: FriendzyColors.success,
    fontSize: FriendzyFontSize.caption,
    fontWeight: FriendzyFontWeight.medium,
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: FriendzySpacing.sm,
    marginVertical: FriendzySpacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: FriendzySpacing.md,
  },
  statValue: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.bold,
  },
  statLabel: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    textAlign: 'center',
  },
  panel: {
    gap: FriendzySpacing.sm,
  },
  panelTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  panelText: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
  },
});
