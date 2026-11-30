import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import LiveMap from '@/components/explore/live-map';
import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';
import { FriendzyErrorMessage } from '@/components/ui/error-message';
import { FriendzyInput } from '@/components/ui/input';
import { listLocalFavouriteIds, setLocalFavourite } from '@/lib/local-favourites';
import { filterPlaceIdeas, PLACE_CATEGORIES } from '@/lib/local-places';
import { searchLivePlaces, type LivePlace } from '@/lib/live-places';
import { loadNearbyPlaces, type NearbyPlace } from '@/lib/nearby-places';

export default function ExploreScreen() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [liveQuery, setLiveQuery] = useState('');
  const [livePlaces, setLivePlaces] = useState<LivePlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<LivePlace | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const [nearbyRadius, setNearbyRadius] = useState(5);
  const [nearbyCity, setNearbyCity] = useState<string | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);

  const loadFavourites = useCallback(async () => {
    try {
      setFavouriteIds(await listLocalFavouriteIds());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load saved places.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFavourites();
  }, [loadFavourites]);

  async function handleToggle(placeId: string, saved: boolean) {
    setError(null);
    try {
      const result = await setLocalFavourite(placeId, saved);
      if (result.error) {
        setError(result.error);
        return;
      }
      await loadFavourites();
    } finally {
      // The list reload handles the UI update.
    }
  }

  async function handleLiveSearch() {
    setLiveError(null);
    setLiveLoading(true);
    try {
      const result = await searchLivePlaces(liveQuery);
      setLivePlaces(result.places);
      setLiveError(result.error);
      setSelectedPlace(result.places[0] ?? null);
    } finally {
      setLiveLoading(false);
    }
  }

  async function handleNearby() {
    setNearbyError(null);
    setNearbyLoading(true);
    try {
      const result = await loadNearbyPlaces(nearbyRadius);
      setNearbyCity(result.city);
      setNearbyPlaces(result.places);
      setNearbyError(result.error);
      if (result.places[0]) setSelectedPlace(result.places[0]);
    } finally {
      setNearbyLoading(false);
    }
  }

  const visiblePlaces = filterPlaceIdeas(search, category).filter(
    (place) => !savedOnly || favouriteIds.includes(place.id),
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.localNote}>
          Live map needs internet. Offline ideas below work with no connection.
        </Text>

        <Text style={styles.title}>Explore</Text>

        <Text style={styles.sectionTitle}>Places near you</Text>
        <Text style={styles.explain}>
          Uses your device location to find real places around you. Your location is never saved or
          sent to FRIENDZY.
        </Text>
        <Text style={styles.fieldLabel}>Search distance</Text>
        <View style={styles.categories}>
          {[2, 5, 10, 25].map((km) => (
            <FriendzyButton
              key={km}
              label={`${km} km`}
              onPress={() => setNearbyRadius(km)}
              variant={km === nearbyRadius ? 'primary' : 'ghost'}
            />
          ))}
        </View>
        <FriendzyButton
          label="Find places near me"
          onPress={handleNearby}
          loading={nearbyLoading}
          fullWidth
        />
        {nearbyCity ? <Text style={styles.nearbyCity}>Showing places near {nearbyCity}</Text> : null}
        {nearbyError ? <FriendzyErrorMessage message={nearbyError} /> : null}
        {nearbyPlaces.map((place) => (
          <FriendzyCard key={place.id} style={styles.placeCard}>
            <Text style={styles.placeName}>{place.name}</Text>
            <Text style={styles.placeCategory}>
              {place.category} · {place.distanceKm.toFixed(1)} km away
            </Text>
            <Text style={styles.placeDetail}>{place.detail}</Text>
            <FriendzyButton
              label="Show on map"
              onPress={() => setSelectedPlace(place)}
              variant={selectedPlace?.id === place.id ? 'primary' : 'secondary'}
            />
          </FriendzyCard>
        ))}

        <Text style={styles.sectionTitle}>Live map and place search</Text>
        <Text style={styles.explain}>
          Powered by OpenStreetMap — no API key. Please search politely; their free service has
          rate limits.
        </Text>
        <FriendzyInput
          placeholder="Search a real place..."
          value={liveQuery}
          onChangeText={setLiveQuery}
          helper="Try a city, a landmark or a street."
        />
        <FriendzyButton
          label="Search live places"
          onPress={handleLiveSearch}
          loading={liveLoading}
          fullWidth
        />
        {liveError ? <FriendzyErrorMessage message={liveError} /> : null}

        <LiveMap place={selectedPlace} />

        {livePlaces.length > 0 ? (
          <View style={styles.results}>
            {livePlaces.map((place) => (
              <FriendzyButton
                key={place.id}
                label={`${place.name} · ${place.detail}`}
                onPress={() => setSelectedPlace(place)}
                variant={selectedPlace?.id === place.id ? 'primary' : 'ghost'}
                fullWidth
              />
            ))}
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Offline ideas</Text>
        <FriendzyInput
          placeholder="Search place ideas..."
          value={search}
          onChangeText={setSearch}
          helper="Try a name, a category or a word like “picnic”."
        />

        <Text style={styles.sectionTitle}>Categories</Text>
        <View style={styles.categories}>
          {PLACE_CATEGORIES.map((item) => (
            <FriendzyButton
              key={item}
              label={item}
              onPress={() => setCategory(item)}
              variant={item === category ? 'primary' : 'ghost'}
            />
          ))}
        </View>

        <FriendzyButton
          label={savedOnly ? 'Show all ideas' : 'Show saved only'}
          onPress={() => setSavedOnly((value) => !value)}
          variant={savedOnly ? 'primary' : 'secondary'}
          fullWidth
        />

        {error ? <FriendzyErrorMessage message={error} /> : null}
        {loading ? <ActivityIndicator color={FriendzyColors.primary} /> : null}

        <Text style={styles.sectionTitle}>Places to suggest</Text>
        {!loading && visiblePlaces.length === 0 ? (
          <Text style={styles.noResults}>No ideas match that search or filter.</Text>
        ) : null}
        {visiblePlaces.map((place) => {
          const saved = favouriteIds.includes(place.id);
          const expanded = expandedId === place.id;
          return (
            <FriendzyCard key={place.id} style={styles.placeCard}>
              <Text style={styles.placeName}>{place.name}</Text>
              <Text style={styles.placeCategory}>{place.category}</Text>
              <Text style={styles.placeDetail}>{place.summary}</Text>
              <View style={styles.cardActions}>
                <FriendzyButton
                  label={expanded ? 'Hide details' : 'Details'}
                  onPress={() => setExpandedId(expanded ? null : place.id)}
                  variant="ghost"
                />
                <FriendzyButton
                  label={saved ? 'Remove' : 'Save'}
                  onPress={() => handleToggle(place.id, !saved)}
                  variant={saved ? 'primary' : 'secondary'}
                />
              </View>
              {expanded ? <Text style={styles.tip}>Tip: {place.tip}</Text> : null}
            </FriendzyCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FriendzyColors.background,
  },
  content: {
    padding: FriendzySpacing.lg,
    gap: FriendzySpacing.md,
  },
  localNote: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    textAlign: 'center',
  },
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.heading,
    fontWeight: FriendzyFontWeight.bold,
    marginTop: FriendzySpacing.sm,
  },
  sectionTitle: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.subtitle,
    fontWeight: FriendzyFontWeight.semibold,
    marginTop: FriendzySpacing.lg,
  },
  explain: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.caption,
    lineHeight: 18,
  },
  fieldLabel: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
  },
  nearbyCity: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
  },
  results: {
    gap: FriendzySpacing.sm,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
  },
  placeCard: {
    gap: FriendzySpacing.xs,
    marginTop: FriendzySpacing.sm,
  },
  placeName: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  placeCategory: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.caption,
    fontWeight: FriendzyFontWeight.semibold,
  },
  placeDetail: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
  },
  cardActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
    marginTop: FriendzySpacing.sm,
  },
  tip: {
    color: FriendzyColors.success,
    fontSize: FriendzyFontSize.body,
    marginTop: FriendzySpacing.sm,
  },
  noResults: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
    padding: FriendzySpacing.lg,
  },
});
