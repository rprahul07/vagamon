import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";
import { useRef, useState } from "react";

import { useDestinations } from "../../hooks/queries";
import { canPinOnMap, mapEmbedUrl, placeQuery, type MapPlace } from "../../lib/maps";
import type { Destination } from "../../lib/types";
import { Reveal } from "../ui/Reveal";
import { NavigateLink } from "../ui/Shared";

interface Stop {
  id: string;
  label: string;
  note: string;
  zoom: number;
  place: MapPlace;
}

/** Always present, so the map still works if the catalog fails to load. */
const OVERVIEW: Stop = {
  id: "overview",
  label: "All of Vagamon",
  note: "The whole hill station",
  zoom: 12,
  place: { name: "Vagamon" },
};

function toStop(d: Destination): Stop {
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

/* ------------------------------------------------------- contour lines */

/**
 * One wobbly closed ring. The sine terms are fixed, so every render matches.
 * Curving through the midpoints keeps it smooth at any scale with few points.
 */
function contourRing(cx: number, cy: number, radius: number, seed: number) {
  const count = 48;
  const points = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const wobble =
      1 +
      0.17 * Math.sin(3 * angle + seed) +
      0.09 * Math.sin(5 * angle + seed * 1.7) +
      0.04 * Math.sin(9 * angle + seed * 0.6);
    return [cx + radius * wobble * Math.cos(angle), cy + radius * wobble * 0.74 * Math.sin(angle)];
  });
  const midpoint = (i: number) => {
    const [ax, ay] = points[i % count];
    const [bx, by] = points[(i + 1) % count];
    return `${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2).toFixed(1)}`;
  };
  let d = `M${midpoint(count - 1)} `;
  points.forEach(([x, y], i) => {
    d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${midpoint(i)} `;
  });
  return `${d}Z`;
}

const CONTOURS = [
  ...Array.from({ length: 11 }, (_, i) => contourRing(150, 90, 34 * (i + 1), 1.3)),
  ...Array.from({ length: 9 }, (_, i) => contourRing(330, 790, 42 * (i + 1), 4.1)),
];

function Contours() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1240 800"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full fill-none stroke-tea/25"
    >
      {CONTOURS.map((d, i) => (
        // Every fourth ring is heavier, like the index lines on a survey map.
        <path key={i} d={d} strokeWidth={i % 4 === 3 ? 1.4 : 0.7} />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------- section */

/**
 * The landing page's map: a folded survey sheet with the catalog's places as a
 * trail. Nothing is drawn over the iframe itself, so Google's map, logo and
 * terms stay fully visible.
 */
export function VagamonMap() {
  const { data } = useDestinations();
  const [activeId, setActiveId] = useState(OVERVIEW.id);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const frame = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const needle = useTransform(scrollYProgress, [0, 1], [-70, 290]);

  const stops = [
    OVERVIEW,
    ...(data ?? [])
      .filter(canPinOnMap)
      .sort((a, b) => distanceKm(a) - distanceKm(b))
      .map(toStop),
  ];
  const active = stops.find((s) => s.id === activeId) ?? OVERVIEW;
  const query = placeQuery(active.place);

  return (
    <section id="map" className="container-page pt-20">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-3xl bg-beige">
          <Contours />

          <div className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10 lg:p-10">
            <div className="min-w-0">
              <p className="eyebrow">Find your way</p>
              <h2 className="mt-1 font-serif text-3xl leading-tight text-ink sm:text-4xl">Vagamon, unfolded</h2>
              <p className="mt-2 max-w-md text-sm text-muted-fg">
                Pick a stop on the trail and the map flies there. Nearest stops first.
              </p>

              {/* A swipeable row on phones, so the stops stay beside the map;
                  a walkable trail from the large breakpoint up. */}
              <ol className="relative -mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:mx-0 lg:block lg:space-y-0.5 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
                <span
                  aria-hidden
                  className="absolute bottom-6 left-[21px] top-6 hidden border-l-2 border-dashed border-tea/45 lg:block"
                />
                {stops.map((s, i) => {
                  const isActive = s.id === active.id;
                  return (
                    <li key={s.id} className="shrink-0">
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveId(s.id)}
                        className={`relative flex w-full items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest lg:rounded-2xl lg:border-transparent lg:py-2 lg:pl-2 ${
                          isActive
                            ? "border-forest bg-white lg:bg-white/70"
                            : "border-tea/30 bg-white/50 hover:bg-white/70 lg:bg-transparent lg:hover:bg-white/40"
                        }`}
                      >
                        <span className="relative grid h-7 w-7 shrink-0 place-items-center">
                          <span className="absolute inset-0 rounded-full border-2 border-tea/50 bg-beige" />
                          {isActive && (
                            <motion.span
                              layoutId="trail-pin"
                              className="absolute inset-0 rounded-full bg-gold ring-4 ring-gold/30"
                              transition={{ type: "spring", stiffness: 260, damping: 26 }}
                            />
                          )}
                          <span
                            className={`relative text-[11px] font-bold ${isActive ? "text-[#22190A]" : "text-forest"}`}
                          >
                            {i === 0 ? <MapPin className="h-3.5 w-3.5" /> : i}
                          </span>
                        </span>
                        <span className="min-w-0">
                          <span className="block whitespace-nowrap text-sm font-semibold text-ink lg:whitespace-normal">
                            {s.label}
                          </span>
                          {s.note && <span className="hidden text-xs text-muted-fg lg:block">{s.note}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* The sheet unfolds from its centre crease as it scrolls in. The
                outer wrapper watches the viewport because a fully clipped
                element can't reliably report itself as visible. The negative
                inset leaves room for the shadow once it's open. */}
            <motion.div
              ref={frame}
              initial={reduce ? false : "folded"}
              whileInView="open"
              viewport={{ once: true, margin: "-100px" }}
              className="flex min-w-0"
            >
              <motion.div
                variants={{
                  folded: { clipPath: "inset(-60px 50% -60px 50%)" },
                  open: {
                    clipPath: "inset(-60px -60px -60px -60px)",
                    transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
                className="flex w-full min-w-0 flex-col rounded-2xl bg-white shadow-lift"
              >
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-fg">
                <span className="flex items-center gap-2.5">
                  <motion.span
                    aria-hidden
                    className="grid h-6 w-6 place-items-center rounded-full border border-line text-earth"
                    style={reduce ? undefined : { rotate: needle }}
                  >
                    <Navigation className="h-3 w-3 fill-current" />
                  </motion.span>
                  9.69° N, 76.91° E
                </span>
                <span>1,100 m</span>
              </div>

              <div className="relative min-h-[340px] flex-1 overflow-hidden bg-canvas sm:min-h-[420px] lg:min-h-[480px]">
                {/* A fresh iframe per stop. Changing `src` on one would add a
                    browser history entry, and Back would walk through the map. */}
                <iframe
                  key={query}
                  title={`Google Map of ${active.label}`}
                  src={mapEmbedUrl(query, active.zoom)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  onLoad={() => setLoadedId(active.id)}
                  className="absolute inset-0 h-full w-full border-0"
                />
                <AnimatePresence>
                  {loadedId !== active.id && (
                    <motion.div
                      key={active.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="pointer-events-none absolute inset-0 grid place-items-center bg-beige"
                    >
                      <p className="flex items-center gap-2 text-sm font-medium text-forest">
                        <MapPin className="h-4 w-4 animate-bounce" />
                        Flying to {active.label}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-serif text-xl leading-tight text-ink">{active.label}</p>
                  {active.note && <p className="text-xs text-muted-fg">{active.note}</p>}
                </div>
                <NavigateLink {...active.place} className="btn-primary !px-4 !py-2" />
              </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
