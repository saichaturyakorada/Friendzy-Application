import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

import { FriendzyButton } from './button';

export type FriendzyEmptyStateProps = {
  title: string;
  message?: string;
  /** Optional decorative element, for example a simple icon. */
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
};

export function FriendzyEmptyState({
  title,
  message,
  icon,
  actionLabel,
  onAction,
}: FriendzyEmptyStateProps) {
  const showAction = Boolean(actionLabel && onAction);

  return (
    <View style={styles.container}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {showAction ? (
        <FriendzyButton label={actionLabel!} onPress={onAction!} variant="secondary" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: FriendzySpacing.md,
    padding: FriendzySpacing.xxl,
  },
  icon: {
    marginBottom: FriendzySpacing.sm,
  },
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
  },
  message: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
  },
});
