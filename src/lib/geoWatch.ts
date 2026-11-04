/**
 * The standing hazards shown in the landing page's Geo watch panel, ordered
 * from the foothills up. Beacons are placed from this list, so adding or
 * removing a note needs no layout change.
 *
 * This is general guidance, never a live status. Live alerts come from the
 * admin console: publish an announcement with the "warning" tone and it appears
 * in the panel's alert slot as well as the banner above the navigation.
 */
export interface GeoNote {
  id: string;
  /** Short name under the beacon. */
  label: string;
  title: string;
  where: string;
  when: string;
  body: string;
  action: string;
}

export const GEO_NOTES: GeoNote[] = [
  {
    id: "ghat-road",
    label: "Ghat road",
    title: "Hairpins and sudden fog",
    where: "The roads climbing up to Vagamon",
    when: "All year, worst at dusk",
    body: "The way up is narrow and full of blind bends, and mist can close in quickly enough to hide the next one.",
    action: "Arrive before dark, use low beams in fog and sound your horn at blind bends.",
  },
  {
    id: "monsoon-slopes",
    label: "Steep slopes",
    title: "Landslides after heavy rain",
    where: "Hillsides and cut slopes along the roads",
    when: "Monsoon, June to November",
    body: "Soaked hillsides can give way with little warning, and hill roads may close at short notice.",
    action: "If an orange or red rain alert is out, delay the drive and ask your host about the road.",
  },
  {
    id: "rock-edges",
    label: "Viewpoints",
    title: "Drop-offs and wet rock",
    where: "Cliffs and rock edges at the viewpoints",
    when: "All year",
    body: "Not every edge has a railing, and rock and grass turn slippery once the mist settles.",
    action: "Stay well back from the edge, and skip the photo if the ground is wet.",
  },
  {
    id: "open-meadows",
    label: "Open meadows",
    title: "Lightning on open ground",
    where: "Meadows, hilltops and exposed trails",
    when: "Afternoons, April to May and October to November",
    body: "Storms can build quickly over high ground, and a bare ridge is the wrong place to be caught.",
    action: "Plan treks for the morning. At the first thunder, head down and keep away from lone trees.",
  },
];

/** Where visitors can check today's official warnings. */
export const GEO_SOURCES = [
  { label: "KSDMA alerts", href: "https://sdma.kerala.gov.in/" },
  { label: "IMD forecast", href: "https://mausam.imd.gov.in/" },
];
