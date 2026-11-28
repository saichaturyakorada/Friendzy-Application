import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

/**
 * The first screen a user sees. It gently fades in, then the index route
 * moves on to onboarding after a short delay.
 */
export function FriendzySplash() {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // The operating-system splash was held by preventAutoHideAsync() in the
    // root layout, so it is safe to hide it now that our UI is on screen.
    SplashScreen.hideAsync().catch(() => undefined);

    Animated.timing(opacity, {
      toValue: 1,
      duration: 400,
      // Web has no native animation driver; native platforms do.
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[styles.container, { opacity }]}
      accessibilityLabel="FRIENDZY splash screen">
      <View style={styles.logo}>
        <Text style={styles.logoText}>F</Text>
      </View>
      <Text style={styles.name}>FRIENDZY</Text>
      <Text style={styles.tagline}>Better times, together.</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: FriendzyColors.background,
    gap: FriendzySpacing.md,
  },
  logo: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: FriendzyRadius.xl,
    backgroundColor: FriendzyColors.primary,
    marginBottom: FriendzySpacing.lg,
  },
  logoText: {
    color: FriendzyColors.white,
    fontSize: FriendzyFontSize.display,
    fontWeight: FriendzyFontWeight.bold,
  },
  name: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    letterSpacing: 2,
  },
  tagline: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.bodyLarge,
  },
});
