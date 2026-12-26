import { useMemo } from "react";

import type { MapPlace } from "../lib/maps";
import type { Hotel } from "../lib/types";
import { useHotels } from "./queries";

export interface MapStop {
  id: string;
  label: string;
  note: string;
  zoom: number;
  place: MapPlace;
  /** The stay's own page. The overview has none. */
  to?: string;
}

/** Always present, so the map still works if the catalog fails to load. */
export const OVERVIEW_STOP: MapStop = {
  id: "overview",
  label: "All of Vagamon",
  note: "The whole hill station",
  zoom: 12,
  place: { name: "Vagamon" },
};

const toStop = (h: Hotel): MapStop => ({
  id: h.id,
  label: h.name,
  note: [h.category, h.distanceFromCenterKm === null ? h.location : `${h.distanceFromCenterKm} km from town`]
    .filter(Boolean)
    .join(" · "),
  zoom: 14,
  place: { name: h.name, area: h.location, latitude: h.latitude, longitude: h.longitude },
  to: `/stays/${h.id}`,
});

/** The overview, then every stay in the order the listing shows them. */
export function useMapStops(): MapStop[] {
  const { data } = useHotels();
  return useMemo(() => [OVERVIEW_STOP, ...(data ?? []).map(toStop)], [data]);
}
