import { randomUUID } from 'expo-crypto';

import { getCurrentLocalUser } from '@/lib/local-auth';
import { getDatabase, type LocalGameRoundRow } from '@/lib/local-db';
import { GAME_DECKS, type GameId, type GamePrompt } from '@/lib/local-games';

/** Prompts the user actually saw, saved on this device for their account. */
export type GameHistoryItem = {
  id: string;
  gameName: string;
  prompt: string;
  answer: string | null;
  occurredAt: string;
};

function nameForGame(gameId: string): string {
  return GAME_DECKS.find((game) => game.id === gameId)?.name ?? gameId;
}

export async function saveLocalGameRound(gameId: GameId, prompt: GamePrompt): Promise<void> {
  const user = await getCurrentLocalUser();
  if (!user) return;

  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO local_game_rounds (id, user_id, game_id, prompt_text, answer, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [randomUUID(), user.id, gameId, prompt.text, prompt.answer ?? null, new Date().toISOString()],
  );
}

export async function listLocalGameHistory(limit = 8): Promise<GameHistoryItem[]> {
  const user = await getCurrentLocalUser();
  if (!user) return [];

  const database = await getDatabase();
  const rows = await database.getAllAsync<LocalGameRoundRow>(
    `SELECT id, game_id, prompt_text, answer, created_at
       FROM local_game_rounds
      WHERE user_id = ?
      ORDER BY created_at DESC, rowid DESC
      LIMIT ?`,
    [user.id, limit],
  );

  return rows.map((row) => ({
    id: row.id,
    gameName: nameForGame(row.game_id),
    prompt: row.prompt_text,
    answer: row.answer,
    occurredAt: row.created_at,
  }));
}

export async function clearLocalGameHistory(): Promise<void> {
  const user = await getCurrentLocalUser();
  if (!user) return;

  const database = await getDatabase();
  await database.runAsync('DELETE FROM local_game_rounds WHERE user_id = ?', [user.id]);
}
