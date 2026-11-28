import { StyleSheet, Text } from 'react-native';

import { FriendzyColors, FriendzyFontSize } from '@/constants/friendzy-theme';
import type { LivePlace } from '@/lib/live-places';

type LiveMapProps = {
  place: LivePlace | null;
};

/** Native placeholder: the embedded map is web-only in this first pass. */
export default function LiveMap({ place }: LiveMapProps) {
  return (
    <Text style={styles.note}>
      {place
        ? `Selected: ${place.name} — the embedded map is available in the web browser for now.`
        : 'The embedded live map is available in the web browser for now.'}
    </Text>
  );
}

const styles = StyleSheet.create({
  note: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    textAlign: 'center',
  },
});
