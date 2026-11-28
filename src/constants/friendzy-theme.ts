/**
 * FRIENDZY design tokens.
 *
 * A "design token" is a named value for something visual, such as a colour or
 * a gap between elements. Components import these names instead of repeating
 * raw values like '#7C5CFC' everywhere. If we change a colour here, the whole
 * app changes with it.
 *
 * `as const` tells TypeScript these values are fixed. That helps catch typos
 * such as FriendzyColors.primry at development time.
 */

export const FriendzyColors = {
  primary: '#7C5CFC',
  primaryDark: '#6244D6',
  primarySoft: '#F1ECFF',
  lavender: '#B9A7F7',

  background: '#FFFFFF',
  surface: '#F7F6FA',
  border: '#E8E5F1',

  text: '#211F2B',
  textSecondary: '#6F6B7D',

  success: '#2E9E6B',
  error: '#E5484D',
  warning: '#F5A524',

  white: '#FFFFFF',
  black: '#000000',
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

/** Rounded corners for cards, buttons and inputs. */
export const FriendzyRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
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
 * Subtle shadows. `shadow*` properties are used by iOS/web; `elevation` is
 * the Android equivalent. Including both keeps cards looking similar on each
 * platform.
 */
export const FriendzyShadow = {
  card: {
    shadowColor: FriendzyColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  raised: {
    shadowColor: FriendzyColors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
} as const;
