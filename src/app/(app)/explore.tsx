import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyCard } from '@/components/ui/card';
import { FriendzyInput } from '@/components/ui/input';
import { SampleDataNote } from '@/components/ui/sample-data-note';

const categories = ['Restaurants', 'Cafes', 'Movies', 'Shopping', 'Activities', 'Hangout spots'];

const places = [
  { name: 'The Lavender Cafe', detail: 'Cafe · 4.6 · 1.2 km away' },
  { name: 'Riverside Bowling', detail: 'Activities · 4.4 · 3 km away' },
];

export default function ExploreScreen() {
  const [search, setSearch] = useState('');

  const visiblePlaces = places.filter((place) =>
    place.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <SampleDataNote text="Sample places — real place search needs an API key in Phase 6." />

        <Text style={styles.title}>Explore</Text>
        <FriendzyInput
          placeholder="Search places..."
          value={search}
          onChangeText={setSearch}
          helper="Try typing a name from the list below."
        />

        <Text style={styles.sectionTitle}>Categories</Text>
        <View style={styles.categories}>
          {categories.map((category) => (
            <View key={category} style={styles.chip}>
              <Text style={styles.chipText}>{category}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Places to suggest</Text>
        {visiblePlaces.map((place) => (
          <FriendzyCard key={place.name} style={styles.placeCard}>
            <Text style={styles.placeName}>{place.name}</Text>
            <Text style={styles.placeDetail}>{place.detail}</Text>
          </FriendzyCard>
        ))}

        {visiblePlaces.length === 0 ? (
          <Text style={styles.noResults}>No sample places match that search.</Text>
        ) : null}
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
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FriendzySpacing.sm,
  },
  chip: {
    paddingHorizontal: FriendzySpacing.md,
    paddingVertical: FriendzySpacing.sm,
    borderRadius: FriendzyRadius.pill,
    backgroundColor: FriendzyColors.primarySoft,
  },
  chipText: {
    color: FriendzyColors.primaryDark,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.medium,
  },
  placeCard: {
    gap: FriendzySpacing.xs,
  },
  placeName: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.bodyLarge,
    fontWeight: FriendzyFontWeight.semibold,
  },
  placeDetail: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
  },
  noResults: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.body,
    textAlign: 'center',
    padding: FriendzySpacing.lg,
  },
});
