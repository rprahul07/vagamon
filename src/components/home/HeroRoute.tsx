import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useRef, useState } from "react";

import { useMapStops } from "../../hooks/useMapStops";
import { Contours } from "./Contours";

/** As many names as fit side by side. The map further down has every stay. */
const MAX_STOPS = 7;
const MOVE_MS = 1500;
const HOLD_MS = 1900;

/**
 * How far down the panel the route runs at t (0 = left edge, 1 = right edge), in
 * percent. It never rises above a third of the way down, so the pin standing on
 * it still fits at the top of the panel's shortest height on a phone.
 */
const routeY = (t: number) => 58 + 22 * Math.sin(t * Math.PI * 2.4 + 0.9) + 3 * Math.sin(t * 19);

const ROUTE_PATH = Array.from({ length: 161 }, (_, i) => {
  const t = i / 160;
  return `${i ? "L" : "M"}${(t * 1000).toFixed(1)} ${routeY(t).toFixed(2)}`;
}).join(" ");

const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/**
 * The map animation on the first screen: a pin walking a route through the
 * first few stays. It's a stylised trail, not to scale, and it leads into the
 * real Google Map further down the page.
 *
 * The timeline is worked out from a clock that only runs while the panel is on
 * screen and not paused, so pausing can't leave it out of step.
 */
export function HeroRoute({
  paused,
  onOpenMap,
  className = "",
}: {
  paused: boolean;
  onOpenMap: (stopId?: string) => void;
  className?: string;
}) {
  const stops = useMapStops().slice(1, 1 + MAX_STOPS);
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const inView = useInView(panel);
  const clock = useRef(0);
  const [active, setActive] = useState(0);

  const stopT = (i: number) => 0.07 + (0.86 * (i + 0.5)) / stops.length;

  const progress = useMotionValue(0);
  const markerOpacity = useMotionValue(0);
  const left = useTransform(progress, (t) => `${t * 100}%`);
  const top = useTransform(progress, (t) => `${routeY(t)}%`);
  const reveal = useTransform(progress, (t) => `inset(0 ${100 - t * 100}% 0 0)`);

  useAnimationFrame((_, delta) => {
    if (paused || reduce || !inView || stops.length === 0) return;
    clock.current += delta;
    const segment = MOVE_MS + HOLD_MS;
    const elapsed = clock.current % (segment * stops.length);
    const i = Math.floor(elapsed / segment);
    const local = elapsed - i * segment;
    const from = i === 0 ? 0 : stopT(i - 1);
    progress.set(from + (stopT(i) - from) * easeInOut(Math.min(local / MOVE_MS, 1)));
    // Fade back in at the start of each lap rather than jumping across the panel.
    markerOpacity.set(i === 0 ? Math.min(local / 400, 1) : 1);
    setActive(i);
  });

  const current = stops[active];
  // Keeps the name inside the panel: it sits on whichever side has more room.
  const nameOnLeft = stops.length > 0 && stopT(active) > 0.6;

  return (
    <motion.div
      ref={panel}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`relative w-full max-w-5xl overflow-hidden rounded-3xl border border-white/20 bg-ink/45 ${className}`}
    >
      <Contours className="stroke-white/20" />

      {/* Decorative for assistive tech, and skipped by Tab so keyboard users
          reach the search quickly: "Open the map" below is the way in. */}
      <div aria-hidden className="absolute inset-0">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path
            d={ROUTE_PATH}
            fill="none"
            stroke="white"
            strokeOpacity={0.45}
            strokeWidth={2}
            strokeDasharray="2 8"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <motion.svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          style={reduce ? undefined : { clipPath: reveal }}
        >
          <path
            d={ROUTE_PATH}
            fill="none"
            stroke="#DAA75D"
            strokeWidth={3}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>

        {stops.map((stop, i) => {
          const t = stopT(i);
          const reached = reduce || i <= active;
          return (
            <button
              key={stop.id}
              type="button"
              tabIndex={-1}
              onClick={() => onOpenMap(stop.id)}
              style={{ left: `${t * 100}%`, top: `${routeY(t)}%` }}
              className="group absolute grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center"
            >
              <span
                className={`h-3 w-3 rounded-full ring-2 ring-ink/50 transition-all duration-500 group-hover:scale-125 ${
                  reached ? "bg-gold" : "bg-white"
                }`}
              />
              <span
                className={`absolute top-[30px] hidden whitespace-nowrap text-[11px] font-semibold text-white transition-opacity duration-300 [text-shadow:0_1px_6px_rgba(16,25,17,0.9)] [@media(min-width:1024px)_and_(min-height:760px)]:block ${
                  !reduce && i === active ? "opacity-0" : "opacity-90"
                }`}
              >
                {stop.label}
              </span>
            </button>
          );
        })}

        {!reduce && current && (
          <motion.div className="pointer-events-none absolute" style={{ left, top, opacity: markerOpacity }}>
            <div className="absolute bottom-0 left-0 -translate-x-1/2">
              <MapPin className="h-7 w-7 fill-gold text-[#22190A] drop-shadow-lg sm:h-8 sm:w-8" strokeWidth={1.5} />
              <motion.span
                key={current.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className={`absolute top-0 flex items-baseline gap-1.5 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-white ${
                  nameOnLeft ? "right-full mr-1" : "left-full ml-1"
                }`}
              >
                {current.label}
                <span className="hidden font-medium text-gold sm:inline">{current.note}</span>
              </motion.span>
            </div>
          </motion.div>
        )}
      </div>

      <p className="pointer-events-none absolute left-5 top-3.5 hidden font-serif text-lg text-white [text-shadow:0_1px_8px_rgba(16,25,17,0.8)] sm:block">
        Vagamon, unfolded
      </p>
      <button
        type="button"
        onClick={() => onOpenMap(current?.id)}
        aria-label="Open the map"
        className="absolute right-2 top-2 inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-full bg-white/90 text-xs font-semibold text-forest shadow-soft transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:right-2.5 sm:top-2.5 sm:px-3"
      >
        {/* Just the icon on phones, where the words would sit on the route. */}
        <span className="hidden sm:inline">Open the map</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}
