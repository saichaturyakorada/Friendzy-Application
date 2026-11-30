/**
 * Location-aware place suggestions.
 *
 * Your device location is read only when you tap the button. It is held in
 * memory just long enough to search OpenStreetMap and is never saved, sent to
 * FRIENDZY or shared. No API key or account is needed.
 */

import * as Location from 'expo-location';

import type { LivePlace } from '@/lib/live-places';

export type NearbyPlace = LivePlace & {
  category: string;
  distanceKm: number;
};

export type NearbyResult = {
  city: string | null;
  places: NearbyPlace[];
  error: string | null;
};

type Coordinates = {
  ok: true;
  latitude: number;
  longitude: number;
};

type CoordinateError = {
  ok: false;
  error: string;
};

type CoordinateResult = Coordinates | CoordinateError;

type CategoryQuery = {
  label: string;
  query: string;
};

/** A few broad searches give a useful mix without hammering the free service. */
const CATEGORY_QUERIES: CategoryQuery[] = [
  { label: 'Cafés', query: 'cafe' },
  { label: 'Food & drink', query: 'restaurant' },
  { label: 'Outdoors', query: 'park' },
  { label: 'Culture', query: 'museum' },
  { label: 'Fun', query: 'cinema' },
];

type NominatimRow = {
  place_id?: number;
  osm_type?: string;
  osm_id?: number;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  address?: {
    road?: string;
    suburb?: string;
    city_district?: string;
    city?: string;
    town?: string;
    village?: string;
  };
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Straight-line distance in kilometres between two map points. */
function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(a));
}

async function getCoordinates(): Promise<CoordinateResult> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      return {
        ok: false,
        error: 'Location was not allowed. Turn it on in your device settings to find places near you.',
      };
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      ok: true,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch {
    return {
      ok: false,
      error: 'Could not get your location. Check that location services are turned on.',
    };
  }
}

/** Best-effort city name. A failure here never blocks the nearby search. */
async function findCityName(latitude: number, longitude: number): Promise<string | null> {
  try {
    const url =
      'https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&addressdetails=1&lat=' +
      encodeURIComponent(String(latitude)) +
      '&lon=' +
      encodeURIComponent(String(longitude));
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;

    const row = (await response.json()) as NominatimRow;
    const address = row.address;
    return (
      address?.city ??
      address?.town ??
      address?.village ??
      address?.city_district ??
      row.display_name?.split(',')[0]?.trim() ??
      null
    );
  } catch {
    return null;
  }
}

async function searchCategory(
  latitude: number,
  longitude: number,
  radiusKm: number,
  category: CategoryQuery,
): Promise<NearbyPlace[]> {
  // A square around the player; results outside the circle are filtered later.
  const latDelta = radiusKm / 111;
  const lonDelta = radiusKm / (111 * Math.max(0.2, Math.cos((latitude * Math.PI) / 180)));
  const viewbox = [
    longitude - lonDelta,
    latitude - latDelta,
    longitude + lonDelta,
    latitude + latDelta,
  ]
    .map((value) => value.toFixed(5))
    .join(',');

  const url =
    'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&bounded=1&q=' +
    encodeURIComponent(category.query) +
    '&viewbox=' +
    encodeURIComponent(viewbox);
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Nearby search failed.');

  const rows = (await response.json()) as NominatimRow[];
  return rows
    .filter((row) => row.lat && row.lon)
    .map((row) => {
      const placeLat = Number(row.lat);
      const placeLon = Number(row.lon);
      const address = row.address;
      const detail =
        [address?.road, address?.suburb, address?.city]
          .filter(Boolean)
          .join(', ') ||
        row.display_name?.split(',').slice(1, 3).map((part) => part.trim()).join(', ') ||
        'OpenStreetMap result';

      return {
        id: `${row.osm_type ?? 'place'}-${row.osm_id ?? row.place_id ?? row.name ?? category.query}`,
        name: row.name?.trim() || row.display_name?.split(',')[0]?.trim() || 'Unnamed place',
        detail,
        latitude: placeLat,
        longitude: placeLon,
        category: category.label,
        distanceKm: distanceKm(latitude, longitude, placeLat, placeLon),
      };
    })
    .filter((place) => place.distanceKm <= radiusKm * 1.5);
}

/**
 * Reads the current location, works out the city, then collects nearby places
 * from OpenStreetMap. Only the returned results live in app memory.
 */
export async function loadNearbyPlaces(radiusKm: number): Promise<NearbyResult> {
  const coordinates = await getCoordinates();
  if (!coordinates.ok) {
    return { city: null, places: [], error: coordinates.error };
  }

  const { latitude, longitude } = coordinates;
  const city = await findCityName(latitude, longitude);

  const places: NearbyPlace[] = [];
  const seen = new Set<string>();
  let networkFailed = false;

  // Nominatim asks for no more than one request per second. Be a good guest.
  await wait(1100);
  for (let index = 0; index < CATEGORY_QUERIES.length; index += 1) {
    if (index > 0) await wait(1100);
    try {
      const found = await searchCategory(latitude, longitude, radiusKm, CATEGORY_QUERIES[index]);
      for (const place of found) {
        if (seen.has(place.id)) continue;
        seen.add(place.id);
        places.push(place);
      }
    } catch {
      networkFailed = true;
    }
  }

  places.sort((a, b) => a.distanceKm - b.distanceKm);

  if (places.length === 0) {
    return {
      city,
      places: [],
      error: networkFailed
        ? 'Could not reach OpenStreetMap. Check your internet connection.'
        : `No places found within ${radiusKm} km. Try a bigger distance.`,
    };
  }

  return { city, places: places.slice(0, 20), error: null };
}
