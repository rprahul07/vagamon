import { canPinOnMap, type MapPlace } from "../lib/maps";
import type { Destination } from "../lib/types";
import { useDestinations } from "./queries";

export interface MapStop {
  id: string;
  label: string;
  note: string;
  zoom: number;
  place: MapPlace;
}

/** Always present, so the map still works if the catalog fails to load. */
export const OVERVIEW_STOP: MapStop = {
  id: "overview",
  label: "All of Vagamon",
  note: "The whole hill station",
  zoom: 12,
  place: { name: "Vagamon" },
};

function toStop(d: Destination): MapStop {
  return {
    id: d.id,
    label: d.name,
    note: [d.categories[0], d.distanceLabel].filter(Boolean).join(" · "),
    zoom: 14,
    place: { name: d.name, area: d.location, latitude: d.latitude, longitude: d.longitude },
  };
}

const distanceKm = (d: Destination) => {
  const km = Number.parseFloat(d.distanceLabel ?? "");
  return Number.isNaN(km) ? Number.POSITIVE_INFINITY : km;
};

/** The overview, then every place that can be pinned on a map, nearest first. */
export function useMapStops(): MapStop[] {
  const { data } = useDestinations();
  return [
    OVERVIEW_STOP,
    ...(data ?? [])
      .filter(canPinOnMap)
      .sort((a, b) => distanceKm(a) - distanceKm(b))
      .map(toStop),
  ];
}
