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

const groups = [
  { name: 'Weekend Crew', description: 'Plans, polls and photos', members: 6 },
  { name: 'College Friends', description: 'The old gang', members: 12 },
  { name: 'Food Explorers', description: 'New places every month', members: 8 },
];

export default function GroupsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <SampleDataNote text="Sample groups — creating and joining real groups arrives in Phase 3." />

        <Text style={styles.title}>Your groups</Text>
        <FriendzyButton label="Create a group" onPress={() => {}} fullWidth />

        {groups.map((group) => (
          <FriendzyCard key={group.name} style={styles.groupCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{group.name.charAt(0)}</Text>
            </View>
            <View style={styles.groupInfo}>
              <Text style={styles.groupName}>{group.name}</Text>
              <Text style={styles.groupDescription}>{group.description}</Text>
              <Text style={styles.memberCount}>{group.members} members</Text>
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
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    marginTop: FriendzySpacing.sm,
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
