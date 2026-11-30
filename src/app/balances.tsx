import { Redirect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';
import { FriendzyErrorMessage } from '@/components/ui/error-message';
import { useAuth } from '@/context/auth-context';
import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { formatAmount, getPersonalBalance, type PersonalBalance } from '@/lib/local-expenses';

const EMPTY_BALANCE: PersonalBalance = {
  contributed: 0,
  owed: 0,
  net: 0,
  settlements: [],
};

export default function BalancesScreen() {
  const router = useRouter();
  const { loading: authLoading, user } = useAuth();
  const [balance, setBalance] = useState<PersonalBalance>(EMPTY_BALANCE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setBalance(await getPersonalBalance());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not calculate balances.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (authLoading) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <FriendzyButton
          label="← Back to Home"
          onPress={() => router.push('/home')}
          variant="ghost"
          fullWidth
        />
        <Text style={styles.title}>Your balances</Text>
        <Text style={styles.subtitle}>{user?.fullName ?? 'You'}</Text>
        <Text style={styles.note}>
          Based on expenses saved on this device. Each account sees its own view.
        </Text>

        {error ? <FriendzyErrorMessage message={error} /> : null}
        {loading ? <ActivityIndicator color={FriendzyColors.primary} /> : null}

        <FriendzyCard style={styles.summary}>
          <Text style={styles.summaryLabel}>You paid</Text>
          <Text style={styles.summaryValue}>{formatAmount(balance.contributed)}</Text>
          <Text style={styles.summaryLabel}>Your share</Text>
          <Text style={styles.summaryValue}>{formatAmount(balance.owed)}</Text>
          <View style={styles.netBox}>
            <Text style={styles.netLabel}>Overall</Text>
            <Text style={[styles.netValue, balance.net >= 0 ? styles.positive : styles.negative]}>
              {balance.net === 0
                ? 'All settled'
                : `${balance.net > 0 ? 'You are owed' : 'You owe'} ${formatAmount(Math.abs(balance.net))}`}
            </Text>
          </View>
        </FriendzyCard>

        <Text style={styles.sectionTitle}>Who pays whom</Text>
        {!loading && balance.settlements.length === 0 ? (
          <FriendzyCard style={styles.empty}>
            <Text style={styles.emptyText}>Nothing to settle right now.</Text>
          </FriendzyCard>
        ) : null}

        {balance.settlements.map((settlement, index) => {
          const youPay = settlement.fromId === user?.id;
          return (
            <FriendzyCard key={`${settlement.fromId}-${settlement.toId}-${index}`} style={styles.row}>
              <Text style={styles.payText}>
                {youPay ? 'You' : settlement.fromName} →{' '}
                {settlement.toId === user?.id ? 'you' : settlement.toName}
              </Text>
              <Text style={styles.amount}>{formatAmount(settlement.amount)}</Text>
            </FriendzyCard>
          );
        })}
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
    gap: FriendzySpacing.md,
  },
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    marginTop: FriendzySpacing.sm,
  },
  subtitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  note: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    lineHeight: 18,
  },
  summary: {
    gap: FriendzySpacing.sm,
  },
  summaryLabel: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
  },
  summaryValue: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.bold,
  },
  netBox: {
    marginTop: FriendzySpacing.sm,
    padding: FriendzySpacing.md,
    borderRadius: FriendzyRadius.md,
    backgroundColor: FriendzyColors.surface,
    gap: 4,
  },
  netLabel: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
  netValue: {
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  positive: {
    color: FriendzyColors.success,
  },
  negative: {
    color: FriendzyColors.error,
  },
  sectionTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
    marginTop: FriendzySpacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  payText: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.medium,
  },
  amount: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.bold,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: FriendzySpacing.lg,
  },
  emptyText: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
  },
});
