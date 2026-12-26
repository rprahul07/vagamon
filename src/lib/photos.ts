import type { HotelDetail } from "./types";

/**
 * Picks the photo for a catalog entry.
 *
 * Stays carry their own photos, which live in Supabase Storage. An entry
 * without one gets a landscape from `public/photos`: always the same one for
 * the same entry, and never an interior, which would pass for the real room.
 */
const LANDSCAPES = ["hero-hills", "hero-mist", "hero-road", "place-vagamon-meadows", "texture-tea-leaves"];

export const photoUrl = (name: string): string => `/photos/${name}.jpg`;

function stableIndex(id: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash % length;
}

export function imageFor(entity: { id: string; coverImageUrl?: string | null }): string {
  return entity.coverImageUrl?.startsWith("http")
    ? entity.coverImageUrl
    : photoUrl(LANDSCAPES[stableIndex(entity.id, LANDSCAPES.length)]);
}

/** Catalog photos have a half-size copy beside them; other uploads don't. */
export const smallPhoto = (url: string): string => url.replace(/(\/stays\/[\w-]+\/\d+)\.jpg$/, "$1-sm.jpg");

export interface StayPhoto {
  src: string;
  /** The room it shows, when it belongs to just one. */
  caption: string | null;
}

/** Every photo of a stay: the property first, then any only its rooms have. */
export function galleryFor(stay: HotelDetail): StayPhoto[] {
  const rooms = new Map<string, string[]>();
  for (const room of stay.rooms) {
    for (const src of room.images) rooms.set(src, [...(rooms.get(src) ?? []), room.name]);
  }
  const all = [...new Set([...stay.images, ...rooms.keys()])];
  return (all.length > 0 ? all : [imageFor(stay)]).map((src) => {
    const names = rooms.get(src) ?? [];
    return { src, caption: names.length === 1 ? names[0] : null };
  });
}
