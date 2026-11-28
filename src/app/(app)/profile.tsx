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
import { SampleDataNote } from '@/components/ui/sample-data-note';
import { isSupabaseConfigured } from '@/lib/supabase';

const stats = [
  { label: 'Groups', value: '3' },
  { label: 'Outings', value: '5' },
  { label: 'Memories', value: '12' },
];

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <SampleDataNote text="Sample profile — real account data arrives with Supabase in Phase 2." />
        <Text style={styles.backendStatus}>
          {isSupabaseConfigured
            ? 'Backend: connected ✓'
            : 'Backend: not connected yet — see SETUP_GUIDE.md'}
        </Text>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>SC</Text>
        </View>
        <Text style={styles.name}>Sai Chaturya</Text>
        <Text style={styles.email}>sai@example.com</Text>

        <View style={styles.stats}>
          {stats.map((stat) => (
            <FriendzyCard key={stat.label} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </FriendzyCard>
          ))}
        </View>

        <FriendzyButton label="Edit profile" onPress={() => {}} fullWidth />
        <FriendzyButton label="Settings" onPress={() => {}} variant="secondary" fullWidth />
        <FriendzyButton label="Log out" onPress={() => {}} variant="ghost" fullWidth />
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
});
