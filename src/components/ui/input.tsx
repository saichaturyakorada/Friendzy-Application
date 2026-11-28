import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

export type FriendzyInputProps = TextInputProps & {
  /** Label shown above the field. */
  label?: string;
  /** Validation message shown in red below the field. */
  error?: string;
  /** Helpful hint shown below the field when there is no error. */
  helper?: string;
};

export function FriendzyInput({ label, error, helper, style, ...rest }: FriendzyInputProps) {
  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TextInput
        {...rest}
        placeholderTextColor={FriendzyColors.textSecondary}
        accessibilityLabel={label ?? rest.placeholder}
        accessibilityHint={error}
        style={[styles.input, error ? styles.inputError : null, style]}
      />

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helper ? (
        <Text style={styles.helperText}>{helper}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: FriendzySpacing.sm,
  },
  label: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: FriendzyColors.border,
    borderRadius: FriendzyRadius.md,
    backgroundColor: FriendzyColors.white,
    paddingHorizontal: FriendzySpacing.lg,
    paddingVertical: FriendzySpacing.md,
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
  },
  inputError: {
    borderColor: FriendzyColors.error,
  },
  errorText: {
    color: FriendzyColors.error,
    fontSize: FriendzyFontSize.caption,
  },
  helperText: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
  },
});
