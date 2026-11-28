import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';
import { SampleDataNote } from '@/components/ui/sample-data-note';
import { useAuth } from '@/context/auth-context';

const outings = [
  { title: 'Dinner at the lavender cafe', when: 'Saturday, 7:00 PM' },
  { title: 'Movie night', when: 'Next Friday, 8:30 PM' },
];

const activities = [
  'Maya added a new poll: Weekend trip',
  'Arjun paid for the cinema tickets',
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const firstName = user?.fullName?.trim() || user?.email?.split('@')[0] || 'Friend';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <SampleDataNote text="Sample outings and polls on this screen — your groups are saved locally." />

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
            <FriendzyButton label="Plan outing" onPress={() => {}} variant="secondary" fullWidth />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Upcoming outings</Text>
        {outings.map((outing) => (
          <FriendzyCard key={outing.title} style={styles.listCard}>
            <Text style={styles.itemTitle}>{outing.title}</Text>
            <Text style={styles.itemDetail}>{outing.when}</Text>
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
});
