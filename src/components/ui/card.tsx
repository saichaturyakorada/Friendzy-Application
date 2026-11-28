import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import {
  FriendzyColors,
  FriendzyRadius,
  FriendzyShadow,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

export type FriendzyCardProps = ViewProps & {
  children?: ReactNode;
  /** Set to false when you want a card with no inner padding. */
  padded?: boolean;
};

export function FriendzyCard({ children, style, padded = true, ...rest }: FriendzyCardProps) {
  return (
    <View style={[styles.card, padded && styles.padded, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FriendzyColors.white,
    borderRadius: FriendzyRadius.lg,
    borderWidth: 1,
    borderColor: FriendzyColors.border,
    ...FriendzyShadow.card,
  },
  padded: {
    padding: FriendzySpacing.lg,
  },
});
