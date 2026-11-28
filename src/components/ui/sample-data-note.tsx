import { StyleSheet, Text, View } from 'react-native';

import {
  FriendzyColors,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

export type SampleDataNoteProps = {
  text?: string;
};

/**
 * Visible reminder that the content below is placeholder UI content and not
 * stored in any database. This gets removed when a module is connected.
 */
export function SampleDataNote({
  text = 'Sample data — real data appears after backend integration.',
}: SampleDataNoteProps) {
  return (
    <View style={styles.container} accessibilityLabel={text}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: FriendzyColors.primarySoft,
    borderRadius: FriendzyRadius.md,
    paddingHorizontal: FriendzySpacing.md,
    paddingVertical: FriendzySpacing.sm,
  },
  text: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.caption,
    textAlign: 'center',
  },
});
