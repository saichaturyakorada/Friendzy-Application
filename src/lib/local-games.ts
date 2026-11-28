/**
 * Built-in prompt decks for offline play. These are part of the app bundle,
 * so they work with no account, no internet and no database.
 */

export type GameId = 'truth' | 'wyr' | 'likely' | 'quiz' | 'random';

export type GamePrompt = {
  text: string;
  /** Only used by the quiz deck. */
  answer?: string;
};

export type GameDeck = {
  id: GameId;
  name: string;
  detail: string;
  prompts: GamePrompt[];
};

export const GAME_DECKS: GameDeck[] = [
  {
    id: 'truth',
    name: 'Truth or Dare',
    detail: 'Classic prompts — say the truth or take the dare',
    prompts: [
      { text: 'What is the best gift you have ever received?' },
      { text: 'Tell the group about a small habit you cannot break.' },
      { text: 'Dare: Do your best impression of someone in the group.' },
      { text: 'What is a movie you have watched more than three times?' },
      { text: 'Dare: Speak in a silly accent for the next two prompts.' },
      { text: 'What is one place you would visit again tomorrow?' },
      { text: 'Tell us about a time you laughed until it hurt.' },
      { text: 'Dare: Share your most unusual food combination.' },
    ],
  },
  {
    id: 'wyr',
    name: 'Would You Rather',
    detail: 'Pick one of two tricky choices',
    prompts: [
      { text: 'Would you rather have a free concert ticket every month or a free trip every year?' },
      { text: 'Would you rather always be 10 minutes late or 20 minutes early?' },
      { text: 'Would you rather cook every meal or never cook again?' },
      { text: 'Would you rather explore a new city or revisit your favourite one?' },
      { text: 'Would you rather text only or call only for a whole week?' },
      { text: 'Would you rather win a board game or win a talent show?' },
      { text: 'Would you rather have more free time or more money?' },
      { text: 'Would you rather travel by train or by car with your friends?' },
    ],
  },
  {
    id: 'likely',
    name: 'Most Likely To',
    detail: 'Point at the friend who fits best',
    prompts: [
      { text: 'Who is most likely to plan the whole trip?' },
      { text: 'Who is most likely to be late but still smile?' },
      { text: 'Who is most likely to remember everyone’s birthday?' },
      { text: 'Who is most likely to try a new food first?' },
      { text: 'Who is most likely to become famous by accident?' },
      { text: 'Who is most likely to keep the group chat alive?' },
      { text: 'Who is most likely to bring snacks at the right moment?' },
      { text: 'Who is most likely to turn a small plan into a big adventure?' },
    ],
  },
  {
    id: 'quiz',
    name: 'Quick Quiz',
    detail: 'Short questions, reveal the answer when ready',
    prompts: [
      { text: 'Which planet is known as the Red Planet?', answer: 'Mars' },
      { text: 'How many colours are in a rainbow?', answer: 'Seven' },
      { text: 'What is the largest ocean on Earth?', answer: 'The Pacific Ocean' },
      { text: 'Which animal is known as the king of the jungle?', answer: 'The lion' },
      { text: 'How many days are in a leap year?', answer: '366' },
      { text: 'What gas do plants absorb from the air?', answer: 'Carbon dioxide' },
      { text: 'Which shape has three sides?', answer: 'A triangle' },
      { text: 'What is the capital city of Japan?', answer: 'Tokyo' },
    ],
  },
  {
    id: 'random',
    name: 'Random Questions',
    detail: 'A fresh question every round',
    prompts: [
      { text: 'If you could have any superpower for one day, what would it be?' },
      { text: 'What is your favourite way to spend a rainy afternoon?' },
      { text: 'Which song always makes you smile?' },
      { text: 'What is the best advice someone has given you?' },
      { text: 'If you could eat one meal forever, what would it be?' },
      { text: 'What is a skill you would love to learn next year?' },
      { text: 'What is your favourite thing about this group?' },
      { text: 'Where would you go if you had a free ticket right now?' },
    ],
  },
];

/**
 * Picks a random prompt from one deck. If there is more than one prompt, it
 * avoids repeating the one you just saw.
 */
export function pickGamePrompt(gameId: GameId, previousText: string | null): GamePrompt {
  const deck = GAME_DECKS.find((game) => game.id === gameId) ?? GAME_DECKS[0];
  const choices = deck.prompts.filter((prompt) => prompt.text !== previousText);
  const pool = choices.length > 0 ? choices : deck.prompts;
  return pool[Math.floor(Math.random() * pool.length)];
}
