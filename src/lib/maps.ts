export interface MapPlace {
  name: string;
  area?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

const hasCoordinates = ({ latitude, longitude }: MapPlace) => latitude != null && longitude != null;

/**
 * Catalog names Google can't place on its own, each checked by eye against the
 * map. Coordinates in the catalog win, so an entry can go once its place has them.
 */
const SEARCH_OVERRIDES: Record<string, string> = {
  // A name search pins the nearby "Pine Valley" instead. From OpenStreetMap.
  "Pine Forest": "9.6544137,76.93489",
  // Google spells it Uluppuni and has no listing for the sanctuary itself.
  "Ulipooni Wildlife Sanctuary": "Uluppuni Top Station",
};

/** No Google listing or known coordinates: a search only scatters unrelated pins. */
const NOT_ON_GOOGLE = new Set(["Suicide Point"]);

export const canPinOnMap = (place: MapPlace) => hasCoordinates(place) || !NOT_ON_GOOGLE.has(place.name);

/**
 * What to ask Google Maps for. The seed catalog has no coordinates, so this
 * falls back to a search scoped to Vagamon, and Maps resolves real landmarks
 * like "Thangalpara" correctly.
 */
export function placeQuery(place: MapPlace): string {
  const { name, area, latitude, longitude } = place;
  if (hasCoordinates(place)) return `${latitude},${longitude}`;
  return (
    SEARCH_OVERRIDES[name] ??
    [name, area, "Vagamon, Kerala"].filter((part) => part && part.toLowerCase() !== "vagamon").join(", ")
  );
}

export const directionsUrl = (query: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;

/** A map for an iframe. This form needs no API key. */
export const mapEmbedUrl = (query: string, zoom: number) =>
  `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;
