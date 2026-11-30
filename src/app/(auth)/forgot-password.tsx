import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyCard } from '@/components/ui/card';

/** Local accounts have no email service, so this screen explains the options. */
export default function ForgotPasswordScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>FRIENDZY</Text>
        <Text style={styles.title}>Forgot your password?</Text>
        <Text style={styles.subtitle}>
          FRIENDZY keeps accounts on this device only, so it cannot email you a reset link.
        </Text>

        <FriendzyCard style={styles.card}>
          <Text style={styles.stepTitle}>What you can do</Text>
          <Text style={styles.step}>1. Try the password you used when you signed up.</Text>
          <Text style={styles.step}>
            2. If it still does not work, create a new local account with a new password.
          </Text>
          <Text style={styles.step}>
            3. Existing groups, outings and polls stay on this device under the old account.
          </Text>
        </FriendzyCard>

        <Link href="/login" style={styles.backLink}>
          Back to log in
        </Link>
        <Link href="/register" style={styles.backLink}>
          Create a new account
        </Link>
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
    paddingTop: FriendzySpacing.xxl,
    gap: FriendzySpacing.sm,
  },
  brand: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.bold,
    letterSpacing: 2,
    textAlign: 'center',
  },
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    textAlign: 'center',
    marginTop: FriendzySpacing.xl,
  },
  subtitle: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.bodyLarge,
    textAlign: 'center',
    marginBottom: FriendzySpacing.lg,
  },
  card: {
    gap: FriendzySpacing.md,
  },
  stepTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  step: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    lineHeight: 20,
  },
  backLink: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
    marginTop: FriendzySpacing.lg,
  },
});
