import { Link } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';
import { FriendzyErrorMessage } from '@/components/ui/error-message';
import { FriendzyInput } from '@/components/ui/input';
import { useAuth } from '@/context/auth-context';

export default function ForgotPasswordScreen() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSendLink() {
    setNote(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const result = await sendPasswordReset(email.trim());

      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.message) {
        setNote(result.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>FRIENDZY</Text>
        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.subtitle}>
          Enter your email and we will send you a reset link.
        </Text>

        <FriendzyCard style={styles.form}>
          <FriendzyInput
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />

          {error ? <FriendzyErrorMessage message={error} /> : null}
          {note ? <Text style={styles.note}>{note}</Text> : null}

          <FriendzyButton
            label="Send reset link"
            onPress={handleSendLink}
            loading={submitting}
            fullWidth
          />
        </FriendzyCard>

        <Link href="/login" style={styles.backLink}>
          Back to log in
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
    fontSize: FriendzyFontSize.title,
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
  form: {
    gap: FriendzySpacing.lg,
  },
  note: {
    color: FriendzyColors.success,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
  },
  backLink: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
    marginTop: FriendzySpacing.lg,
  },
});
