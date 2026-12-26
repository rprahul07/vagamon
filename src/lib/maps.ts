export interface MapPlace {
  name: string;
  area?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

/**
 * What to ask Google Maps for: the exact spot when the catalog has it, and
 * otherwise the listing's name, which Google places on its own.
 */
export function placeQuery({ name, area, latitude, longitude }: MapPlace): string {
  if (latitude != null && longitude != null) return `${latitude},${longitude}`;
  return [name, area, "Vagamon, Kerala"].filter((part) => part && part.toLowerCase() !== "vagamon").join(", ");
}

export const directionsUrl = (query: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;

/** A map for an iframe. This form needs no API key. */
export const mapEmbedUrl = (query: string, zoom: number) =>
  `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;
