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

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  function handleLogin() {
    setNote(null);

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setNote('UI preview only — Supabase login will be connected in Phase 2.');
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>FRIENDZY</Text>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Log in to see what your friends are planning.</Text>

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
          <FriendzyInput
            label="Password"
            placeholder="Your password"
            secureTextEntry
            autoComplete="current-password"
            value={password}
            onChangeText={setPassword}
          />

          {error ? <FriendzyErrorMessage message={error} /> : null}
          {note ? <Text style={styles.note}>{note}</Text> : null}

          <FriendzyButton label="Log in" onPress={handleLogin} fullWidth />

          <Link href="/forgot-password" style={styles.forgotLink}>
            Forgot password?
          </Link>
        </FriendzyCard>

        <Text style={styles.footer}>
          New here? <Link href="/register">Create an account</Link>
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
  form: {
    gap: FriendzySpacing.lg,
  },
  note: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
  },
  forgotLink: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
  },
  footer: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
    marginTop: FriendzySpacing.lg,
  },
});
