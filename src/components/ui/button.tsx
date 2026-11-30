import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzyShadow,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

export type FriendzyButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type FriendzyButtonProps = {
  /** Text shown inside the button. */
  label: string;
  /** Function called when the user taps the button. */
  onPress: () => void;
  variant?: FriendzyButtonVariant;
  disabled?: boolean;
  /** Shows a spinner and blocks taps while work is happening. */
  loading?: boolean;
  fullWidth?: boolean;
};

export function FriendzyButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
}: FriendzyButtonProps) {
  const unavailable = disabled || loading;
  const labelColor =
    variant === 'primary' || variant === 'danger' ? FriendzyColors.white : FriendzyColors.primaryDark;

  return (
    <Pressable
      onPress={onPress}
      disabled={unavailable}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: unavailable, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        fullWidth && styles.fullWidth,
        unavailable && styles.disabled,
        pressed && !unavailable && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: FriendzySpacing.xl,
    borderRadius: FriendzyRadius.pill,
  },
  primary: {
    backgroundColor: FriendzyColors.primary,
    ...FriendzyShadow.raised,
  },
  secondary: {
    backgroundColor: FriendzyColors.primarySoft,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: FriendzyColors.border,
  },
  danger: {
    backgroundColor: FriendzyColors.error,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
});
