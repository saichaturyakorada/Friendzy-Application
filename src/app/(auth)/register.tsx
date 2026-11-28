import { Link, useRouter } from 'expo-router';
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

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister() {
    setNote(null);

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in every field.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const result = await signUp(email.trim(), password, name.trim());

      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.message) {
        // Email confirmation is on: the account exists but we cannot enter
        // the app until the user clicks the link in their inbox.
        setNote(result.message);
        return;
      }

      router.replace('/home');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>FRIENDZY</Text>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Your friends are waiting on the other side.</Text>

        <FriendzyCard style={styles.form}>
          <FriendzyInput
            label="Your name"
            placeholder="e.g. Sai"
            autoComplete="name"
            value={name}
            onChangeText={setName}
          />
          <FriendzyInput
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          <FriendzyInput
            label="Password"
            placeholder="At least 6 characters"
            secureTextEntry
            autoComplete="new-password"
            value={password}
            onChangeText={setPassword}
          />
          <FriendzyInput
            label="Confirm password"
            placeholder="Repeat your password"
            secureTextEntry
            autoComplete="new-password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {error ? <FriendzyErrorMessage message={error} /> : null}
          {note ? <Text style={styles.note}>{note}</Text> : null}

          <FriendzyButton
            label="Create account"
            onPress={handleRegister}
            loading={submitting}
            fullWidth
          />
        </FriendzyCard>

        <Text style={styles.footer}>
          Already have an account? <Link href="/login">Log in</Link>
        </Text>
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
    paddingTop: FriendzySpacing.xl,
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
    marginTop: FriendzySpacing.lg,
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
  footer: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
    marginTop: FriendzySpacing.lg,
  },
});
