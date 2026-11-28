import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { FriendzyColors } from '@/constants/friendzy-theme';
import { useAuth } from '@/context/auth-context';

/**
 * Screens inside the (app) folder share the bottom tab bar.
 * The parentheses make this a "route group": it organises files without
 * adding a URL segment, so home.tsx is still reachable at /home.
 *
 * Once Supabase is connected, these screens require a signed-in user. Until
 * then the Phase 1 sample screens stay reachable so the UI can still be tried.
 */
export default function AppLayout() {
  const { isConfigured, loading, user } = useAuth();

  if (!isConfigured) {
    return <AppTabs />;
  }

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={FriendzyColors.primary} />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  return <AppTabs />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: FriendzyColors.background,
  },
});
