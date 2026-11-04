import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";

import { useLiveAlert } from "../../hooks/queries";
import { GEO_NOTES } from "../../lib/geoWatch";

/** Rough reading pace, so a short live alert doesn't crawl past. */
const SECONDS_PER_CHARACTER = 0.17;

/**
 * The moving strip in the hero, leading into the Geo watch section. It carries
 * the standing hazards, or the admin's live alert instead when one is posted.
 * Standing notes keep their season beside them so they can't be read as
 * something happening today.
 */
export function GeoTicker({
  paused,
  onTogglePause,
  className = "",
}: {
  paused: boolean;
  onTogglePause: () => void;
  className?: string;
}) {
  const alert = useLiveAlert();
  const reduce = useReducedMotion();

  const label = alert ? "Live alert" : "Geo watch";
  const summary = alert ? alert.text : `${GEO_NOTES.length} things to know before you climb`;

  const items = alert
    ? [{ id: "live", lead: "", text: alert.text }]
    : GEO_NOTES.map((n) => ({ id: n.id, lead: n.label, text: `${n.title} · ${n.when}` }));
  const characters = items.reduce((sum, item) => sum + item.lead.length + item.text.length, 0);
  const seconds = Math.max(16, characters * SECONDS_PER_CHARACTER);

  const goToGeoWatch = () => document.getElementById("geo-watch")?.scrollIntoView({ block: "start" });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`flex h-9 min-w-0 items-center overflow-hidden rounded-full border pr-1 backdrop-blur-md transition-colors duration-500 ${
        alert ? "border-gold bg-gold text-[#22190A]" : "border-white/25 bg-ink/70 text-white"
      } ${className}`}
    >
      <button
        type="button"
        onClick={goToGeoWatch}
        aria-label={`Go to Geo watch. ${label}: ${summary}`}
        className="group flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-full pl-3.5 pr-1.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
      >
        <span
          className={`flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] ${
            alert ? "" : "text-gold"
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
          </span>
          {label}
        </span>
        <span className="h-3.5 w-px shrink-0 bg-current opacity-30" />

        {reduce ? (
          <span className="min-w-0 flex-1 truncate text-xs font-medium">{summary}</span>
        ) : (
          <span className="flex min-w-0 flex-1 overflow-hidden text-xs [mask-image:linear-gradient(90deg,transparent,black_20px,black_calc(100%-20px),transparent)]">
            {/* Two copies, each at least as wide as the strip, so the loop has
                no gap however short the message is. */}
            {[0, 1].map((copy) => (
              <span
                key={copy}
                className="flex min-w-full shrink-0 animate-ticker items-center justify-around group-hover:[animation-play-state:paused] group-focus-visible:[animation-play-state:paused]"
                style={{ animationDuration: `${seconds}s`, animationPlayState: paused ? "paused" : undefined }}
              >
                {items.map((item) => (
                  <span key={item.id} className="flex items-center gap-1.5 whitespace-nowrap px-5">
                    {item.lead && <strong className="font-semibold">{item.lead}</strong>}
                    <span className={alert ? "font-semibold" : "text-white/90"}>{item.text}</span>
                  </span>
                ))}
              </span>
            ))}
          </span>
        )}

        <ArrowRight className="hidden h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 sm:block" />
      </button>

      {!reduce && (
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={paused ? "Play the map and alert animations" : "Pause the map and alert animations"}
          aria-pressed={paused}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current"
        >
          {paused ? <Play className="h-3 w-3 fill-current" /> : <Pause className="h-3 w-3 fill-current" />}
        </button>
      )}
    </motion.div>
  );
}
