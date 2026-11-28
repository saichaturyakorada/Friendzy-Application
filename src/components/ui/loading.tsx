import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

export type FriendzyLoadingProps = {
  message?: string;
};

export function FriendzyLoading({ message = 'Loading...' }: FriendzyLoadingProps) {
  return (
    <View style={styles.container} accessibilityLabel={message}>
      <ActivityIndicator size="large" color={FriendzyColors.primary} />
      <Text style={styles.message}>{message}</Text>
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
  message: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.medium,
  },
});
