import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import {
  FriendzyColors,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import type { LivePlace } from '@/lib/live-places';

type LiveMapProps = {
  place: LivePlace | null;
};

/**
 * Native map. Uses OpenStreetMap's free embed page inside a WebView, so no API
 * key or billing account is required. The web app uses Leaflet instead.
 */
export default function LiveMap({ place }: LiveMapProps) {
  // A small box around the selected point keeps the marker in view.
  const span = 0.01;
  const bbox = place
    ? [
        place.longitude - span,
        place.latitude - span,
        place.longitude + span,
        place.latitude + span,
      ].join(',')
    : '-180,-60,180,75';

  const uri =
    'https://www.openstreetmap.org/export/embed.html?bbox=' +
    encodeURIComponent(bbox) +
    '&layer=mapnik' +
    (place
      ? '&marker=' + encodeURIComponent(`${place.latitude},${place.longitude}`)
      : '');

  return (
    <View style={styles.wrap}>
      <View style={styles.map}>
        <WebView
          source={{ uri }}
          style={styles.webview}
          accessibilityLabel="OpenStreetMap map"
        />
      </View>
      <Text style={styles.note}>
        {place
          ? `Showing ${place.name} · © OpenStreetMap contributors`
          : 'Drag the map to explore · © OpenStreetMap contributors'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: FriendzySpacing.xs,
  },
  map: {
    height: 260,
    borderRadius: FriendzyRadius.md,
    overflow: 'hidden',
    backgroundColor: FriendzyColors.surface,
    borderWidth: 1,
    borderColor: FriendzyColors.border,
  },
  webview: {
    flex: 1,
    backgroundColor: FriendzyColors.surface,
  },
  note: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    textAlign: 'center',
  },
});
