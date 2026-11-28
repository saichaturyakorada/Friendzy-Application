/**
 * Built-in place ideas for offline browsing. These are suggestions, not live
 * map results: no API key, no distance, no ratings and no internet required.
 */

export type PlaceIdea = {
  id: string;
  name: string;
  category: string;
  summary: string;
  tip: string;
};

export const PLACE_CATEGORIES = [
  'All',
  'Cafes',
  'Food',
  'Outdoors',
  'Culture',
  'Hangout',
  'Activities',
] as const;

export const PLACE_IDEAS: PlaceIdea[] = [
  {
    id: 'book-cafe',
    name: 'The Little Book Cafe',
    category: 'Cafes',
    summary: 'Quiet corner with board games and long conversations',
    tip: 'Ask about the monthly puzzle night.',
  },
  {
    id: 'lavender-coffee',
    name: 'Lavender Coffee Bar',
    category: 'Cafes',
    summary: 'Soft lighting, good pastries and comfortable seats',
    tip: 'Great for a low-key catch-up after work.',
  },
  {
    id: 'night-market',
    name: 'Night Market Stroll',
    category: 'Food',
    summary: 'Street food and window shopping in one evening',
    tip: 'Go hungry and share a few different dishes.',
  },
  {
    id: 'brunch',
    name: 'Sunday Brunch Spot',
    category: 'Food',
    summary: 'A slow morning with friends and a big table',
    tip: 'Book ahead if your group is large.',
  },
  {
    id: 'riverside-walk',
    name: 'Riverside Walk',
    category: 'Outdoors',
    summary: 'An easy walk with a view and plenty of photo stops',
    tip: 'Sunset is the best time to go.',
  },
  {
    id: 'park-picnic',
    name: 'Community Park Picnic',
    category: 'Outdoors',
    summary: 'Blanket, snacks and a few hours of talking',
    tip: 'Bring a speaker, but keep it friendly for neighbours.',
  },
  {
    id: 'art-gallery',
    name: 'Local Art Gallery',
    category: 'Culture',
    summary: 'Small exhibits that spark big conversations',
    tip: 'Check for free entry days before you go.',
  },
  {
    id: 'cinema-marathon',
    name: 'Cinema Marathon',
    category: 'Culture',
    summary: 'Two films and a long discussion afterwards',
    tip: 'Pick films with different moods.',
  },
  {
    id: 'board-games',
    name: 'Board Game Lounge',
    category: 'Hangout',
    summary: 'A long table and short rules everyone can learn',
    tip: 'Let one person teach each game.',
  },
  {
    id: 'rooftop',
    name: 'Rooftop Hangout',
    category: 'Hangout',
    summary: 'City lights, easy music and no rush to leave',
    tip: 'Check the weather first.',
  },
  {
    id: 'bowling',
    name: 'Bowling Night',
    category: 'Activities',
    summary: 'Friendly competition that works for any group size',
    tip: 'Teams of two keep everyone involved.',
  },
  {
    id: 'escape-room',
    name: 'Escape Room',
    category: 'Activities',
    summary: 'Solve puzzles together under a little time pressure',
    tip: 'Start with a beginner room.',
  },
];

/** Filters the built-in ideas by name, summary, category or saved status. */
export function filterPlaceIdeas(query: string, category: string): PlaceIdea[] {
  const text = query.trim().toLowerCase();

  return PLACE_IDEAS.filter((place) => {
    const categoryMatches = category === 'All' || place.category === category;
    const searchMatches =
      !text ||
      place.name.toLowerCase().includes(text) ||
      place.summary.toLowerCase().includes(text) ||
      place.category.toLowerCase().includes(text);
    return categoryMatches && searchMatches;
  });
}
