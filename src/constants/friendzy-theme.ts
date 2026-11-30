/**
 * FRIENDZY design tokens.
 *
 * A calm, minimalist palette: soft sage surfaces, deep green actions and
 * dark slate text. Screens import these names instead of raw hex values, so
 * one change here updates the whole app.
 */

export const FriendzyColors = {
  /** Deep sage — main actions and links. */
  primary: '#52796F',
  /** Dark slate green — pressed states and strong accents. */
  primaryDark: '#354F52',
  /** Light sage — soft fills, chips and selected backgrounds. */
  primarySoft: '#CAD2C5',
  /** Mid sage — gentle highlights and decorative details. */
  accent: '#84A98C',

  /** Clean neutral base so the green palette can breathe. */
  background: '#FFFFFF',
  surface: '#F6F8F4',
  border: '#CAD2C5',

  /** Darkest palette colour — readable headings and body text. */
  text: '#2F3E46',
  textSecondary: '#52796F',

  /** Semantic colours kept distinct, but restrained. */
  success: '#52796F',
  error: '#B45757',
  warning: '#84A98C',

  white: '#FFFFFF',
  black: '#2F3E46',
} as const;

/** Consistent gaps and padding, measured in device-independent pixels. */
export const FriendzySpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** Simple, soft corners — no heavy decoration. */
export const FriendzyRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  pill: 999,
} as const;

/** Text sizes, from small captions up to large display headings. */
export const FriendzyFontSize = {
  caption: 12,
  body: 14,
  bodyLarge: 16,
  subtitle: 18,
  title: 22,
  heading: 28,
  display: 34,
} as const;

export const FriendzyFontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

/**
 * Barely-there shadows. Minimalist screens rely on spacing and colour rather
 * than strong elevation. `elevation` is the Android equivalent.
 */
export const FriendzyShadow = {
  card: {
    shadowColor: FriendzyColors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  raised: {
    shadowColor: FriendzyColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
} as const;
