import { useActivities, useDestinations, useTaxis } from "./queries";

const isTrek = (category: string | null) => /trek/i.test(category ?? "");

/**
 * The catalog beyond the stays. Each section is filled from the admin console,
 * so an empty one is left out of the page and the menus instead of leading to a
 * blank list.
 */
export function useExplore() {
  const activities = useActivities().data ?? [];
  const places = useDestinations().data ?? [];
  const taxis = useTaxis().data ?? [];
  const treks = activities.filter((a) => isTrek(a.category));
  const trails = places.filter((p) => p.categories.some(isTrek));
  return { activities, places, taxis, treks, trails };
}

/** The menu entries that lead somewhere. */
export function useExploreLinks() {
  const { activities, places, taxis, treks, trails } = useExplore();
  return [
    { to: "/stays", label: "Stays", show: true },
    { to: "/experiences", label: "Experiences", show: activities.length > 0 },
    { to: "/places", label: "Places", show: places.length > 0 },
    { to: "/trekking", label: "Trekking", show: treks.length + trails.length > 0 },
    { to: "/taxi", label: "Taxi", show: taxis.length > 0 },
  ].filter((link) => link.show);
}
