import { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { FriendzyColors, FriendzyRadius } from '@/constants/friendzy-theme';
import type { LivePlace } from '@/lib/live-places';

import 'leaflet/dist/leaflet.css';

type LeafletMap = import('leaflet').Map;
type LeafletMarker = import('leaflet').Marker;
type LeafletModule = typeof import('leaflet');

type LiveMapProps = {
  place: LivePlace | null;
};

/** Web map powered by Leaflet and free OpenStreetMap tiles. */
export default function LiveMap({ place }: LiveMapProps) {
  const holder = useRef<HTMLElement | null>(null);
  const leaflet = useRef<LeafletModule | null>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<LeafletMarker | null>(null);
  const selected = useRef<LivePlace | null>(place);

  const showPlace = useCallback((target: LivePlace | null) => {
    const L = leaflet.current;
    const instance = map.current;
    if (!L || !instance) return;

    marker.current?.remove();
    marker.current = null;

    if (target) {
      const position: import('leaflet').LatLngExpression = [target.latitude, target.longitude];
      instance.setView(position, 14);

      // A built-in pin avoids Leaflet's default marker image files, which the
      // web bundler cannot serve and would otherwise produce 404 errors.
      const icon = L.divIcon({
        className: '',
        html:
          '<div style="width:22px;height:22px;margin:3px;border-radius:50% 50% 50% 0;' +
          'transform:rotate(-45deg);background:#52796F;border:3px solid #FFFFFF;' +
          'box-shadow:0 2px 8px rgba(47,62,70,0.3);"></div>',
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -26],
      });

      marker.current = L.marker(position, { icon })
        .addTo(instance)
        .bindPopup(`${target.name}<br />${target.detail}`)
        .openPopup();
    }
  }, []);

  useEffect(() => {
    let disposed = false;
    let timer: number | undefined;

    // Leaflet uses `window`, so it must be loaded only in the browser.
    void import('leaflet').then((module) => {
      const L = (module as LeafletModule & { default?: LeafletModule }).default ?? module;
      const node = holder.current;
      if (disposed || !node || map.current) return;

      const instance = L.map(node, {
        center: [20, 0],
        zoom: 2,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(instance);

      leaflet.current = L;
      map.current = instance;
      timer = window.setTimeout(() => instance.invalidateSize(), 150);
      showPlace(selected.current);
    });

    return () => {
      disposed = true;
      if (timer !== undefined) window.clearTimeout(timer);
      map.current?.remove();
      map.current = null;
      marker.current = null;
      leaflet.current = null;
    };
  }, [showPlace]);

  useEffect(() => {
    selected.current = place;
    showPlace(place);
  }, [place, showPlace]);

  return (
    <View
      ref={(node) => {
        holder.current = node as unknown as HTMLElement | null;
      }}
      style={styles.map}
      accessibilityLabel="OpenStreetMap map"
    />
  );
}

const styles = StyleSheet.create({
  map: {
    height: 260,
    borderRadius: FriendzyRadius.md,
    overflow: 'hidden',
    backgroundColor: FriendzyColors.surface,
    borderWidth: 1,
    borderColor: FriendzyColors.border,
  },
});
