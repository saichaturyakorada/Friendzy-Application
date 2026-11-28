import { StyleSheet, Text, View } from 'react-native';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

import { FriendzyButton } from './button';

export type FriendzyErrorMessageProps = {
  message: string;
  onRetry?: () => void;
};

export function FriendzyErrorMessage({ message, onRetry }: FriendzyErrorMessageProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <FriendzyButton label="Try again" onPress={onRetry} variant="ghost" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: FriendzySpacing.md,
    alignItems: 'flex-start',
    padding: FriendzySpacing.lg,
    borderRadius: FriendzyRadius.md,
    backgroundColor: FriendzyColors.surface,
    borderWidth: 1,
    borderColor: FriendzyColors.error,
  },
  message: {
    color: FriendzyColors.error,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.medium,
  },
});
