import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Celebration from '@/components/games/celebration';
import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzyShadow,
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
import {
  GAME_DECKS,
  pickGamePrompt,
  pickSurprisePrompt,
  TOTAL_PROMPTS,
  type GameId,
  type GamePrompt,
} from '@/lib/local-games';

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

function hypeLabel(streak: number): string {
  if (streak >= 6) return 'UNSTOPPABLE 🔥🔥';
  if (streak >= 3) return 'ON FIRE 🔥';
  if (streak >= 1) return 'WARMING UP ✨';
  return 'READY WHEN YOU ARE';
}

export default function GamesScreen() {
  const [selectedId, setSelectedId] = useState<GameId>('truth');
  const [current, setCurrent] = useState<GamePrompt>(() => pickGamePrompt('truth', []));
  const [round, setRound] = useState(1);
  const [showAnswer, setShowAnswer] = useState(false);
  const [history, setHistory] = useState<GameHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [burstId, setBurstId] = useState(0);

  const stageOpacity = useRef(new Animated.Value(0)).current;
  const stageScale = useRef(new Animated.Value(0.96)).current;
  const meterWidth = useRef(new Animated.Value(0)).current;

  // Prompts already shown this session (seeded from saved history), so the
  // same question is never shown twice until the whole deck is used up.
  const seenRef = useRef<Set<string>>(new Set());
  const didSeedRef = useRef(false);

  const selectedDeck = GAME_DECKS.find((game) => game.id === selectedId) ?? GAME_DECKS[0];
  const isQuiz = selectedDeck.id === 'quiz' && Boolean(current.answer);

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

  // On first load, seed the seen list from saved history. If the starting
  // prompt was already seen in an earlier session, swap it for a fresh one.
  useEffect(() => {
    if (loading || didSeedRef.current) return;
    didSeedRef.current = true;
    seenRef.current = new Set(history.map((item) => item.prompt));
    setCurrent((shown) =>
      seenRef.current.has(shown.text) ? pickGamePrompt(selectedId, Array.from(seenRef.current)) : shown,
    );
  }, [loading, history, selectedId]);

  // Every new prompt pops in gently so the screen feels alive.
  useEffect(() => {
    stageOpacity.setValue(0);
    stageScale.setValue(0.96);

    Animated.parallel([
      Animated.timing(stageOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: false,
      }),
      Animated.spring(stageScale, {
        toValue: 1,
        tension: 180,
        friction: 14,
        useNativeDriver: false,
      }),
    ]).start();
  }, [current.text, stageOpacity, stageScale]);

  useEffect(() => {
    Animated.timing(meterWidth, {
      toValue: Math.min(round, 10) * 10,
      duration: 320,
      useNativeDriver: false,
    }).start();
  }, [round, meterWidth]);

  // Only prompts the user explicitly asks for are saved.
  async function rememberPrompt(id: GameId, prompt: GamePrompt) {
    try {
      await saveLocalGameRound(id, prompt);
      await loadHistory();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this prompt.');
    }
  }

  function award(points: number, message: string) {
    setScore((value) => value + points);
    setFeedback(message);

    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setBestStreak((value) => Math.max(value, nextStreak));
    if (nextStreak % 3 === 0) setBurstId((value) => value + 1);
  }

  function scorePrompt() {
    const points = 5 + Math.min(streak, 5) * 2;
    award(points, `+${points} points · streak ×${streak + 1}`);
  }

  function scoreQuiz(correct: boolean) {
    if (!correct) {
      setStreak(0);
      setFeedback('No points this time — next one!');
      return;
    }
    const points = 10 + Math.min(streak, 5) * 2;
    award(points, `+${points} points · streak ×${streak + 1}`);
  }

  /** Returns a prompt this player has not seen, restarting only after 100. */
  function nextUniquePrompt(id: GameId): GamePrompt {
    const deck = GAME_DECKS.find((game) => game.id === id) ?? GAME_DECKS[0];
    if (seenRef.current.size >= deck.prompts.length) seenRef.current.clear();
    const prompt = pickGamePrompt(id, Array.from(seenRef.current));
    seenRef.current.add(prompt.text);
    return prompt;
  }

  function selectGame(id: GameId) {
    const prompt = nextUniquePrompt(id);
    setSelectedId(id);
    setCurrent(prompt);
    setRound(1);
    setShowAnswer(false);
    setFeedback(null);
    void rememberPrompt(id, prompt);
  }

  function handleSurprise() {
    if (seenRef.current.size >= TOTAL_PROMPTS) seenRef.current.clear();
    const { gameId, prompt } = pickSurprisePrompt(Array.from(seenRef.current));
    seenRef.current.add(prompt.text);
    setSelectedId(gameId);
    setCurrent(prompt);
    setRound(1);
    setShowAnswer(false);
    setFeedback(null);
    void rememberPrompt(gameId, prompt);
  }

  function nextPrompt() {
    const prompt = nextUniquePrompt(selectedId);
    setCurrent(prompt);
    setRound((value) => value + 1);
    setShowAnswer(false);
    setFeedback(null);
    void rememberPrompt(selectedId, prompt);
  }

  function resetSession() {
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setFeedback(null);
    setRound(1);
    meterWidth.setValue(0);
  }

  async function handleClearHistory() {
    setError(null);
    try {
      await clearLocalGameHistory();
      seenRef.current.clear();
      await loadHistory();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not clear game history.');
    }
  }

  const meterFillWidth = meterWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.localNote}>
          {TOTAL_PROMPTS} unique prompts built in — no repeats until you have seen them all. No internet
          needed.
        </Text>

        <Text style={styles.title}>Games</Text>
        <Text style={styles.subtitle}>Silly prompts, big energy. Pick a deck and go.</Text>

        <FriendzyButton label="🎲 Surprise me" onPress={handleSurprise} fullWidth />

        <Text style={styles.sectionLabel}>Choose a deck</Text>
        <View style={styles.gameGrid}>
          {GAME_DECKS.map((game) => {
            const selected = game.id === selectedId;
            return (
              <Pressable
                key={game.id}
                onPress={() => selectGame(game.id)}
                style={[
                  styles.gameCard,
                  {
                    borderColor: selected ? game.accent : FriendzyColors.border,
                    backgroundColor: selected ? FriendzyColors.primarySoft : FriendzyColors.surface,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text style={styles.gameIcon}>{game.icon}</Text>
                <Text
                  style={[
                    styles.gameName,
                    { color: selected ? FriendzyColors.primaryDark : FriendzyColors.text },
                  ]}
                >
                  {game.name}
                </Text>
                <Text style={styles.gameDetail} numberOfLines={2}>
                  {game.detail}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.scoreRow}>
          <View style={styles.statChip}>
            <Text style={styles.statValue}>{score}</Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
          <View style={styles.statChip}>
            <Text style={[styles.statValue, { color: FriendzyColors.warning }]}>{streak}</Text>
            <Text style={styles.statLabel}>Streak</Text>
          </View>
          <View style={styles.statChip}>
            <Text style={[styles.statValue, { color: FriendzyColors.success }]}>{bestStreak}</Text>
            <Text style={styles.statLabel}>Best</Text>
          </View>
        </View>

        <View style={styles.hypeWrap}>
          <View style={styles.hypeHeader}>
            <Text style={styles.hypeLabel}>{hypeLabel(streak)}</Text>
            <Text style={styles.hypeRound}>ROUND {round}</Text>
          </View>
          <View style={styles.meterTrack}>
            <Animated.View
              style={[
                styles.meterFill,
                { width: meterFillWidth, backgroundColor: selectedDeck.accent },
              ]}
            />
          </View>
        </View>

        <Animated.View
          style={[
            styles.stage,
            {
              opacity: stageOpacity,
              transform: [{ scale: stageScale }],
              borderColor: selectedDeck.accent,
            },
          ]}
        >
          <View style={styles.stageTop}>
            <Text style={styles.stageIcon}>{selectedDeck.icon}</Text>
            <Text style={styles.stageDeck}>{selectedDeck.name}</Text>
          </View>
          <Text style={styles.prompt}>{current.text}</Text>

          {isQuiz ? (
            <View style={styles.answerArea}>
              <FriendzyButton
                label={showAnswer ? 'Hide answer' : 'Reveal answer'}
                onPress={() => setShowAnswer((visible) => !visible)}
                variant="secondary"
                fullWidth
              />
              {showAnswer ? (
                <View style={styles.quizActions}>
                  <Text style={styles.answer}>Answer: {current.answer}</Text>
                  <View style={styles.row}>
                    <FriendzyButton label="Got it ✓" onPress={() => scoreQuiz(true)} />
                    <FriendzyButton
                      label="Not quite"
                      onPress={() => scoreQuiz(false)}
                      variant="ghost"
                    />
                  </View>
                </View>
              ) : null}
            </View>
          ) : (
            <FriendzyButton label="Nailed it! +points" onPress={scorePrompt} fullWidth />
          )}
        </Animated.View>

        {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

        <FriendzyButton label="Next prompt →" onPress={nextPrompt} fullWidth />
        <FriendzyButton label="Reset score" onPress={resetSession} variant="ghost" fullWidth />
        {error ? <FriendzyErrorMessage message={error} /> : null}

        <Text style={styles.hint}>
          Pass the device around, or use these prompts with your group in person. Everything runs
          locally on this device.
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

      <Celebration burstId={burstId} />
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
    paddingBottom: FriendzySpacing.xxl,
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
  sectionLabel: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
    marginTop: FriendzySpacing.sm,
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
  },
  gameCard: {
    width: '47%',
    minHeight: 104,
    padding: FriendzySpacing.md,
    borderRadius: FriendzyRadius.lg,
    borderWidth: 2,
    gap: FriendzySpacing.xs,
    ...FriendzyShadow.card,
  },
  gameIcon: {
    fontSize: 22,
  },
  gameName: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  gameDetail: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    lineHeight: 16,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: FriendzySpacing.sm,
    marginTop: FriendzySpacing.sm,
  },
  statChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: FriendzySpacing.md,
    borderRadius: FriendzyRadius.lg,
    backgroundColor: FriendzyColors.surface,
    borderWidth: 1,
    borderColor: FriendzyColors.border,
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
  hypeWrap: {
    gap: FriendzySpacing.sm,
  },
  hypeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hypeLabel: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.bold,
    letterSpacing: 0.5,
  },
  hypeRound: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    fontWeight: FriendzyFontWeight.semibold,
  },
  meterTrack: {
    height: 8,
    borderRadius: FriendzyRadius.pill,
    backgroundColor: FriendzyColors.border,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: FriendzyRadius.pill,
  },
  stage: {
    padding: FriendzySpacing.lg,
    borderRadius: FriendzyRadius.xl,
    borderWidth: 2,
    backgroundColor: FriendzyColors.white,
    gap: FriendzySpacing.md,
    minHeight: 210,
    ...FriendzyShadow.raised,
  },
  stageTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: FriendzySpacing.sm,
  },
  stageIcon: {
    fontSize: 22,
  },
  stageDeck: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    fontWeight: FriendzyFontWeight.semibold,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  prompt: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.bold,
    lineHeight: 30,
    flexGrow: 1,
  },
  answerArea: {
    gap: FriendzySpacing.sm,
  },
  quizActions: {
    gap: FriendzySpacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: FriendzySpacing.sm,
  },
  answer: {
    color: FriendzyColors.success,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
  },
  feedback: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.bold,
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
  promptMeta: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.caption,
    fontWeight: FriendzyFontWeight.semibold,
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
