import { useRouter } from 'expo-router';
import { useState } from 'react';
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
import { SampleDataNote } from '@/components/ui/sample-data-note';
import { useAuth } from '@/context/auth-context';
import { isSupabaseConfigured } from '@/lib/supabase';

// These counters still come from Phase 1 sample data; real counts arrive with
// the Groups, Outings and Memories modules in later phases.
const stats = [
  { label: 'Groups', value: '3' },
  { label: 'Outings', value: '5' },
  { label: 'Memories', value: '12' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // Real account data once Supabase is connected. Until then we keep the
  // Phase 1 sample values so the preview still makes sense.
  const metadataName = user?.user_metadata?.full_name as string | undefined;
  const displayName = metadataName?.trim() || user?.email?.split('@')[0] || 'Sai';
  const displayEmail = user?.email ?? 'sai@example.com';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <SampleDataNote text="These counters are sample data; real groups, outings and memories arrive in later phases." />
        <Text style={styles.backendStatus}>
          {isSupabaseConfigured
            ? 'Backend: connected ✓'
            : 'Backend: not connected yet — see SETUP_GUIDE.md'}
        </Text>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.email}>{displayEmail}</Text>

        <View style={styles.stats}>
          {stats.map((stat) => (
            <FriendzyCard key={stat.label} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </FriendzyCard>
          ))}
        </View>

        {error ? <FriendzyErrorMessage message={error} /> : null}

        <FriendzyButton label="Edit profile" onPress={() => {}} variant="secondary" fullWidth disabled />
        <FriendzyButton label="Settings" onPress={() => {}} variant="secondary" fullWidth disabled />
        <Text style={styles.comingSoon}>Edit profile and Settings arrive in a later phase.</Text>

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
    color: isSupabaseConfigured ? FriendzyColors.success : FriendzyColors.textSecondary,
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
  },
  statValue: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.bold,
  },
  statLabel: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
  comingSoon: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    textAlign: 'center',
    marginTop: -FriendzySpacing.sm,
  },
});
