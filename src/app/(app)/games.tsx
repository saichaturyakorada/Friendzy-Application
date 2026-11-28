import { useCallback, useEffect, useState } from 'react';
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
import { FriendzyErrorMessage } from '@/components/ui/error-message';
import {
  clearLocalGameHistory,
  listLocalGameHistory,
  saveLocalGameRound,
  type GameHistoryItem,
} from '@/lib/local-game-history';
import { GAME_DECKS, pickGamePrompt, type GameId, type GamePrompt } from '@/lib/local-games';

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function GamesScreen() {
  const [selectedId, setSelectedId] = useState<GameId>('truth');
  const [current, setCurrent] = useState<GamePrompt>(() => pickGamePrompt('truth', null));
  const [round, setRound] = useState(1);
  const [showAnswer, setShowAnswer] = useState(false);
  const [history, setHistory] = useState<GameHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedDeck = GAME_DECKS.find((game) => game.id === selectedId) ?? GAME_DECKS[0];

  const loadHistory = useCallback(async () => {
    try {
      setHistory(await listLocalGameHistory());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load game history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  // Only prompts the user explicitly asks for are saved.
  async function rememberPrompt(id: GameId, prompt: GamePrompt) {
    try {
      await saveLocalGameRound(id, prompt);
      await loadHistory();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this prompt.');
    }
  }

  function selectGame(id: GameId) {
    const prompt = pickGamePrompt(id, current.text);
    setSelectedId(id);
    setCurrent(prompt);
    setRound(1);
    setShowAnswer(false);
    void rememberPrompt(id, prompt);
  }

  function nextPrompt() {
    const prompt = pickGamePrompt(selectedId, current.text);
    setCurrent(prompt);
    setRound((value) => value + 1);
    setShowAnswer(false);
    void rememberPrompt(selectedId, prompt);
  }

  async function handleClearHistory() {
    setError(null);
    try {
      await clearLocalGameHistory();
      await loadHistory();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not clear game history.');
    }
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
        {error ? <FriendzyErrorMessage message={error} /> : null}

        <Text style={styles.hint}>
          Pass the device around, or use this with your group in person. Shared play between phones
          needs a backend and is not available offline.
        </Text>

        <Text style={styles.sectionTitle}>Recent prompts</Text>
        <Text style={styles.historyNote}>Prompts you asked for are saved on this device.</Text>
        {!loading && history.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>No prompts yet. Play a round above.</Text>
          </FriendzyCard>
        ) : null}
        {history.map((item) => (
          <FriendzyCard key={item.id} style={styles.historyCard}>
            <Text style={styles.promptMeta}>
              {item.gameName} · {formatTime(item.occurredAt)}
            </Text>
            <Text style={styles.historyPrompt}>{item.prompt}</Text>
            {item.answer ? <Text style={styles.answer}>Answer: {item.answer}</Text> : null}
          </FriendzyCard>
        ))}
        {history.length > 0 ? (
          <FriendzyButton
            label="Clear history"
            onPress={handleClearHistory}
            variant="ghost"
            fullWidth
          />
        ) : null}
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
  sectionTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
    marginTop: FriendzySpacing.lg,
  },
  historyNote: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
  historyCard: {
    gap: FriendzySpacing.xs,
  },
  historyPrompt: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.body,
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
});
