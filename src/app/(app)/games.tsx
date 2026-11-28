import { useState } from 'react';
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
import { GAME_DECKS, pickGamePrompt, type GameId, type GamePrompt } from '@/lib/local-games';

export default function GamesScreen() {
  const [selectedId, setSelectedId] = useState<GameId>('truth');
  const [current, setCurrent] = useState<GamePrompt>(() => pickGamePrompt('truth', null));
  const [round, setRound] = useState(1);
  const [showAnswer, setShowAnswer] = useState(false);

  const selectedDeck = GAME_DECKS.find((game) => game.id === selectedId) ?? GAME_DECKS[0];

  function selectGame(id: GameId) {
    setSelectedId(id);
    setCurrent(pickGamePrompt(id, current.text));
    setRound(1);
    setShowAnswer(false);
  }

  function nextPrompt() {
    setCurrent(pickGamePrompt(selectedId, current.text));
    setRound((value) => value + 1);
    setShowAnswer(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.localNote}>
          Prompts are built into the app — no internet, account or friends needed.
        </Text>

        <Text style={styles.title}>Games</Text>
        <Text style={styles.subtitle}>Pick a game, then tap for a new prompt.</Text>

        <View style={styles.gameList}>
          {GAME_DECKS.map((game) => (
            <FriendzyButton
              key={game.id}
              label={game.name}
              onPress={() => selectGame(game.id)}
              variant={game.id === selectedId ? 'primary' : 'ghost'}
            />
          ))}
        </View>

        <FriendzyCard style={styles.promptCard}>
          <Text style={styles.promptMeta}>
            {selectedDeck.name} · round {round}
          </Text>
          <Text style={styles.gameDetail}>{selectedDeck.detail}</Text>
          <Text style={styles.prompt}>{current.text}</Text>
          {selectedDeck.id === 'quiz' && current.answer ? (
            <View style={styles.answerArea}>
              <FriendzyButton
                label={showAnswer ? 'Hide answer' : 'Reveal answer'}
                onPress={() => setShowAnswer((visible) => !visible)}
                variant="secondary"
                fullWidth
              />
              {showAnswer ? <Text style={styles.answer}>Answer: {current.answer}</Text> : null}
            </View>
          ) : null}
        </FriendzyCard>

        <FriendzyButton label="Next prompt" onPress={nextPrompt} fullWidth />

        <Text style={styles.hint}>
          Pass the device around, or use this with your group in person. Shared play between phones
          needs a backend and is not available offline.
        </Text>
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
  subtitle: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.bodyLarge,
  },
  gameList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
    marginTop: FriendzySpacing.sm,
  },
  promptCard: {
    gap: FriendzySpacing.sm,
    marginTop: FriendzySpacing.sm,
  },
  promptMeta: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.caption,
    fontWeight: FriendzyFontWeight.semibold,
  },
  gameDetail: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
  },
  prompt: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.semibold,
    lineHeight: 30,
    marginTop: FriendzySpacing.sm,
  },
  answerArea: {
    gap: FriendzySpacing.sm,
    marginTop: FriendzySpacing.md,
  },
  answer: {
    color: FriendzyColors.success,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
  },
  hint: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: FriendzySpacing.md,
  },
});
