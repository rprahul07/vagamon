/**
 * Maps catalog entities to the photography in `public/photos`.
 *
 * The seeded `coverImageUrl`s point at images.vagamonwhispers.app, a host that
 * doesn't resolve — so using them directly would render a page of broken
 * images. The API stays the source of truth for *data*; imagery is resolved
 * here until real photos are uploaded to storage, which is the same approach
 * the Flutter app takes with its bundled assets.
 *
 * Resolution order: a working remote URL wins, then a slug-specific local
 * photo, then a stable per-id fallback so two cards never look identical.
 */

const STAYS: Record<string, string> = {
  "the-tea-cottage": "stay-the-tea-cottage",
  "misthaven-treehouse": "stay-misthaven-treehouse",
  "cardamom-and-co": "stay-cardamom-and-co",
  "skyline-estate": "stay-skyline-estate",
  "cloudsong-villa": "stay-cloudsong-villa",
  "pinewhisper-homestay": "stay-pinewhisper-homestay",
};

const PLACES: Record<string, string> = {
  "vagamon-meadows": "place-vagamon-meadows",
  "pine-forest": "place-pine-forest",
  thangalpara: "place-thangalpara",
  kurisumala: "place-kurisumala",
  "vagamon-lake": "place-vagamon-lake",
  "suicide-point": "place-suicide-point",
  "murugan-mala": "place-murugan-mala",
  "ulipooni-sanctuary": "place-ulipooni-sanctuary",
};

const ACTIVITIES: Record<string, string> = {
  "paraglide-over-the-meadows": "act-paraglide-over-the-meadows",
  "silent-walk-pine-forest": "act-silent-walk-pine-forest",
  "coffee-crawl-in-the-hills": "act-coffee-crawl-in-the-hills",
  "sunrise-trek-kolahalamedu": "act-sunrise-trek-kolahalamedu",
  "off-road-jeep-safari": "act-off-road-jeep-safari",
};

/** Anything without a specific photo falls back to one of these. */
const GENERIC = [
  "hero-hills",
  "hero-mist",
  "place-vagamon-meadows",
  "place-pine-forest",
  "texture-tea-leaves",
  "room-1",
  "room-3",
];

export const ROOM_PHOTOS = ["room-1", "room-2", "room-3", "room-4"] as const;
export const HERO_PHOTOS = ["hero-hills", "hero-mist", "hero-road"] as const;

export const photoUrl = (name: string): string => `/photos/${name}.jpg`;

/** Deterministic pick so the same entity always gets the same fallback. */
function stableIndex(seed: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash % length;
}

function usableRemote(url: string | null | undefined): string | null {
  if (!url) return null;
  // The placeholder host never resolves; treat it as absent.
  if (url.includes("images.vagamonwhispers.app")) return null;
  return url.startsWith("http") ? url : null;
}

type Kind = "stay" | "place" | "activity";

const TABLES: Record<Kind, Record<string, string>> = {
  stay: STAYS,
  place: PLACES,
  activity: ACTIVITIES,
};

export function imageFor(
  kind: Kind,
  entity: { id: string; slug?: string; coverImageUrl?: string | null },
): string {
  const remote = usableRemote(entity.coverImageUrl);
  if (remote) return remote;

  const named = entity.slug ? TABLES[kind][entity.slug] : undefined;
  if (named) return photoUrl(named);

  return photoUrl(GENERIC[stableIndex(entity.id, GENERIC.length)]);
}

/** Gallery for a stay: its own photo first, then room interiors. */
export function galleryFor(entity: { id: string; slug?: string; coverImageUrl?: string | null }): string[] {
  return [imageFor("stay", entity), ...ROOM_PHOTOS.map(photoUrl)];
}
