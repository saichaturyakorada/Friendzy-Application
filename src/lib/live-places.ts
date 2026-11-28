/**
 * Live place search using OpenStreetMap's Nominatim service. No API key is
 * needed, but an internet connection is required and results are rate-limited.
 */

export type LivePlace = {
  id: string;
  name: string;
  detail: string;
  latitude: number;
  longitude: number;
};

type NominatimRow = {
  place_id?: number;
  osm_type?: string;
  osm_id?: number;
  display_name?: string;
  lat?: string;
  lon?: string;
  category?: string;
  type?: string;
};

export type LiveSearchResult = {
  places: LivePlace[];
  error: string | null;
};

export async function searchLivePlaces(query: string): Promise<LiveSearchResult> {
  const text = query.trim();
  if (text.length < 3) {
    return { places: [], error: 'Type at least 3 characters to search.' };
  }

  try {
    const url =
      'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=' +
      encodeURIComponent(text);
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      return { places: [], error: 'Live search failed. Please try again shortly.' };
    }

    const rows = (await response.json()) as NominatimRow[];
    const places: LivePlace[] = rows
      .filter((row) => row.lat && row.lon && row.display_name)
      .map((row) => {
        const parts = (row.display_name ?? '').split(',');
        return {
          id: `${row.osm_type ?? 'place'}-${row.osm_id ?? row.place_id ?? parts[0]}`,
          name: parts[0]?.trim() || 'Unnamed place',
          detail: parts.slice(1, 3).map((part) => part.trim()).join(', ') || 'OpenStreetMap result',
          latitude: Number(row.lat),
          longitude: Number(row.lon),
        };
      });

    return {
      places,
      error: places.length === 0 ? 'No live places found. Try a different search.' : null,
    };
  } catch {
    return { places: [], error: 'Could not reach OpenStreetMap. Check your internet connection.' };
  }
}
