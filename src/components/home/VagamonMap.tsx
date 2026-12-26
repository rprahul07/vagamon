import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { OVERVIEW_STOP, useMapStops } from "../../hooks/useMapStops";
import { mapEmbedUrl, placeQuery } from "../../lib/maps";
import { Reveal } from "../ui/Reveal";
import { NavigateLink } from "../ui/Shared";
import { Contours } from "./Contours";

/**
 * The landing page's map: a folded survey sheet with the stays as a trail.
 * Nothing is drawn over the iframe itself, so Google's map, logo and
 * terms stay fully visible. The selected stop lives in the page, so the hero's
 * route can open the map on a particular place.
 */
export function VagamonMap({ activeId, onSelect }: { activeId: string; onSelect: (stopId: string) => void }) {
  const stops = useMapStops();
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const frame = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const needle = useTransform(scrollYProgress, [0, 1], [-70, 290]);

  const active = stops.find((s) => s.id === activeId) ?? OVERVIEW_STOP;
  const query = placeQuery(active.place);

  // The hero can open the map on a stay further down the list. This scrolls the
  // list itself: scrollIntoView would move the whole page.
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const item = list.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list.current || !item) return;
    list.current.scrollTo({ left: item.offsetLeft - 16, top: item.offsetTop - 64, behavior: "smooth" });
  }, [active.id]);

  return (
    <section id="map" className="container-page pt-20">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-3xl bg-beige">
          <Contours className="stroke-tea/25" />

          <div className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10 lg:p-10">
            <div className="min-w-0">
              <p className="eyebrow">Find your way</p>
              <h2 className="mt-1 font-serif text-3xl leading-tight text-ink sm:text-4xl">Vagamon, unfolded</h2>
              <p className="mt-2 max-w-md text-sm text-muted-fg">
                Pick a stay on the trail and the map flies there.
              </p>

              {/* A swipeable row on phones, so the stops stay beside the map;
                  a walkable trail from the large breakpoint up. */}
              <div
                ref={list}
                className="-mx-1 mt-6 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:mx-0 lg:max-h-[500px] lg:overflow-x-hidden lg:overflow-y-auto lg:px-0 lg:pb-0 lg:pr-2 lg:[scrollbar-width:thin] max-lg:[&::-webkit-scrollbar]:hidden"
              >
                <ol className="relative flex w-max gap-2 lg:block lg:w-auto lg:space-y-0.5">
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
                          onClick={() => onSelect(s.id)}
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
                <div className="flex flex-wrap gap-2">
                  <NavigateLink {...active.place} className="btn-ghost !px-4 !py-2" />
                  {active.to && (
                    <Link to={active.to} className="btn-primary !px-4 !py-2">
                      View stay
                    </Link>
                  )}
                </div>
              </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
