import { DefaultTheme, ThemeProvider } from 'expo-router';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { FriendzyColors } from '@/constants/friendzy-theme';
import { AuthProvider } from '@/context/auth-context';

const NavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: FriendzyColors.primary,
    background: FriendzyColors.background,
    card: FriendzyColors.surface,
    text: FriendzyColors.text,
    border: FriendzyColors.border,
    notification: FriendzyColors.primary,
  },
};

// Keep the operating system splash visible until our own splash screen is ready.
SplashScreen.preventAutoHideAsync();

// FRIENDZY uses a light-only design. Fixing the theme (instead of reading the
// device setting) also prevents server/client mismatches on web.
export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider value={NavigationTheme}>
        <Slot />
      </ThemeProvider>
    </AuthProvider>
  );
}
