import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyCard } from '@/components/ui/card';
import { SampleDataNote } from '@/components/ui/sample-data-note';

const games = [
  { name: 'Truth or Dare', detail: 'Classic party questions' },
  { name: 'Would You Rather', detail: 'Pick one of two tricky choices' },
  { name: 'Most Likely To', detail: 'Vote on your friends' },
  { name: 'Quick Quiz', detail: 'Short questions, fast answers' },
  { name: 'Random Questions', detail: 'Never the same game twice' },
];

export default function GamesScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <SampleDataNote text="Sample games — playable rounds and realtime play arrive in Phase 6." />

        <Text style={styles.title}>Games</Text>
        <Text style={styles.subtitle}>Pick one to play with your group.</Text>

        {games.map((game) => (
          <FriendzyCard key={game.name} style={styles.gameCard}>
            <Text style={styles.gameName}>{game.name}</Text>
            <Text style={styles.gameDetail}>{game.detail}</Text>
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
    fontSize: FriendzyFontSize.bodyLarge,
  },
  gameCard: {
    gap: FriendzySpacing.xs,
    marginTop: FriendzySpacing.sm,
  },
  gameName: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  gameDetail: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
  },
});
