import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarClock, MapPin, Phone, RadioTower } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { useSiteSettings } from "../../hooks/queries";
import { GEO_NOTES, GEO_SOURCES } from "../../lib/geoWatch";
import { Reveal } from "../ui/Reveal";

/* -------------------------------------------------------- the hillside */

const VIEW_W = 1200;
const VIEW_H = 300;

type Ridge = (t: number) => number;

// Height of each ridge at t (0 = foothills, 1 = top). Using functions rather
// than hand-drawn paths lets the beacons sit exactly on the front ridge.
const backRidge: Ridge = (t) => 150 - 60 * t + 30 * Math.sin(t * 6.5 + 4) + 10 * Math.sin(t * 17 + 1);
const midRidge: Ridge = (t) => 192 - 72 * t + 24 * Math.sin(t * 9 + 2.1) + 11 * Math.sin(t * 21);
const frontRidge: Ridge = (t) =>
  262 - 176 * Math.pow(t, 0.85) + 20 * Math.sin(t * 14.5 + 0.6) + 9 * Math.sin(t * 33 + 1.4);

function ridgeLine(ridge: Ridge) {
  const samples = 120;
  let d = "";
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    d += `${i ? "L" : "M"}${(t * VIEW_W).toFixed(1)} ${ridge(t).toFixed(1)} `;
  }
  return d;
}

const ridgeFill = (ridge: Ridge) => `${ridgeLine(ridge)}L${VIEW_W} ${VIEW_H} L0 ${VIEW_H} Z`;

const BEACONS = GEO_NOTES.map((note, i) => {
  const t = (i + 0.55) / (GEO_NOTES.length + 0.1);
  return { note, x: t * 100, y: (frontRidge(t) / VIEW_H) * 100 };
});

function Hillside() {
  const reduce = useReducedMotion();
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-gold/10 to-gold/40" />
      {/* Stretching is safe: the beacons are placed in percentages, which map
          onto a viewBox stretched with preserveAspectRatio="none". */}
      <svg
        aria-hidden
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path d={ridgeFill(backRidge)} fill="#2F5C41" />
        <path d={ridgeFill(midRidge)} fill="#1F4630" />
      </svg>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute left-[-10%] top-[38%] h-16 w-[70%] animate-drift rounded-full bg-white/15 blur-2xl" />
        <span className="absolute right-[-15%] top-[52%] h-20 w-[75%] animate-drift-slow rounded-full bg-white/10 blur-2xl" />
      </div>
      <svg
        aria-hidden
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path d={ridgeFill(frontRidge)} fill="#0E1A12" />
      </svg>
      {/* The route being walked in, as the panel scrolls into view. */}
      <motion.svg
        aria-hidden
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: "inset(0 0% 0 0)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <path
          d={ridgeLine(frontRidge)}
          fill="none"
          stroke="#DAA75D"
          strokeWidth={2}
          strokeDasharray="1 8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>
    </>
  );
}

/* ------------------------------------------------------ live alert slot */

/**
 * The space for live warnings. It reads the admin console's announcement, so an
 * alert can go up without a deploy. Staying silent about the conditions matters
 * here: an empty slot must never read as "the roads are safe".
 */
function LiveAlerts() {
  const { data } = useSiteSettings();
  const a = data?.announcement;
  const alert = a?.enabled && a.tone === "warning" && a.text.trim() ? a : null;
  const link = alert?.linkUrl && alert.linkLabel ? { url: alert.linkUrl, label: alert.linkLabel } : null;
  const linkClass = "inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:no-underline";

  return (
    <div className="mt-6 max-w-xl">
      {alert ? (
        <div role="status" className="rounded-2xl bg-gold px-4 py-3 text-sm text-[#22190A] shadow-glow">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22190A]/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22190A]" />
            </span>
            Live alert from our team
          </p>
          <p className="mt-1.5 font-medium">
            {alert.text}{" "}
            {link &&
              (link.url.startsWith("/") ? (
                <Link to={link.url} className={linkClass}>
                  {link.label}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ) : (
                <a href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {link.label}
                  <ArrowRight className="h-3 w-3" />
                </a>
              ))}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-mist/35 bg-mist/5 px-4 py-3 text-sm text-mist/80">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
            <RadioTower className="h-3.5 w-3.5" />
            Live alerts
          </p>
          <p className="mt-1.5">
            {/* null means the settings couldn't be read, so claim nothing. */}
            {data ? "No alert from our team right now, but that isn't an all-clear. " : ""}
            Check today's official warnings before you set out.
          </p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-mist">
        {GEO_SOURCES.map((s) => (
          <a
            key={s.href}
            href={s.href}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-mist/40 underline-offset-4 hover:decoration-mist"
          >
            {s.label}
          </a>
        ))}
        <a href="tel:112" className="inline-flex items-center gap-1.5 text-gold hover:underline">
          <Phone className="h-3 w-3" />
          Emergency: 112
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- section */

/**
 * Hazards drawn where they actually happen: a cross-section of the climb, with
 * a beacon at each height and a field note pinned beside it.
 */
export function GeoWatch() {
  const [activeId, setActiveId] = useState(GEO_NOTES[0].id);

  return (
    <section id="geo-watch" className="container-page pt-6">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-b from-[#0F2418] to-forest text-mist">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_420px]">
            <div className="min-w-0 p-6 pb-4 sm:p-10 sm:pb-6 lg:col-start-1 lg:row-start-1 lg:p-12 lg:pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Geo watch</p>
              <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">Read the hills before you climb</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-mist/75">
                Each height has its own hazards. Tap a beacon to see what to watch for on the way up.
              </p>
              <LiveAlerts />
            </div>

            <div
              role="group"
              aria-label="Hazards on the way up"
              className="relative h-[230px] sm:h-[270px] lg:col-span-2 lg:row-start-2 lg:h-[290px]"
            >
              <Hillside />
              {BEACONS.map(({ note, x, y }, i) => {
                const isActive = note.id === activeId;
                return (
                  <button
                    key={note.id}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={`${note.label}: ${note.title}`}
                    onClick={() => setActiveId(note.id)}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className="group absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {isActive && <span className="absolute h-7 w-7 animate-ping rounded-full bg-gold/70" />}
                    <span
                      className={`relative grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold shadow-glow transition-all duration-300 ease-brand ${
                        isActive
                          ? "scale-110 bg-gold text-[#22190A]"
                          : "bg-mist text-forest group-hover:scale-110 group-hover:bg-gold/90"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span
                      className={`absolute top-full hidden whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] sm:block ${
                        isActive ? "text-gold" : "text-mist/70 group-hover:text-mist"
                      }`}
                    >
                      {note.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Every note shares one grid cell, so the panel takes the tallest
                note's height and nothing jumps when you switch between them. */}
            <div className="relative grid min-w-0 bg-[#0E1A12] p-5 sm:p-8 lg:col-start-2 lg:row-start-1 lg:bg-transparent lg:pb-0 lg:pl-0 lg:pr-12 lg:pt-12">
              {GEO_NOTES.map((note, i) => {
                const isActive = note.id === activeId;
                return (
                  <motion.article
                    key={note.id}
                    aria-hidden={!isActive}
                    aria-live={isActive ? "polite" : undefined}
                    initial={false}
                    animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    style={{ gridArea: "1 / 1" }}
                    className={`relative flex flex-col rounded-2xl bg-mist p-6 text-ink shadow-lift lg:rotate-[0.7deg] ${
                      isActive ? "" : "invisible"
                    }`}
                  >
                    {/* The pin holding the note to the sheet. */}
                    <span
                      aria-hidden
                      className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-soft ring-2 ring-mist"
                    />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-tea">
                      Field note {i + 1} of {GEO_NOTES.length}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl leading-tight">{note.title}</h3>
                    <ul className="mt-3 space-y-1 text-xs text-muted-fg">
                      <li className="flex items-start gap-1.5">
                        <MapPin className="mt-px h-3.5 w-3.5 shrink-0 text-earth" />
                        {note.where}
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CalendarClock className="mt-px h-3.5 w-3.5 shrink-0 text-earth" />
                        {note.when}
                      </li>
                    </ul>
                    <p className="mt-3 text-sm leading-relaxed text-ink/85">{note.body}</p>
                    <p className="mt-auto pt-4">
                      <span className="block rounded-xl bg-beige px-3.5 py-2.5 text-sm font-medium text-forest">
                        {note.action}
                      </span>
                    </p>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
