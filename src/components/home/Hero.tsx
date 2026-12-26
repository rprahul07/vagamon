import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { addDays, isoDate, MAX_DAYS_AHEAD, MAX_NIGHTS, nightsBetween } from "../../lib/format";
import { photoUrl } from "../../lib/photos";
import { GeoTicker } from "./GeoTicker";
import { HeroRoute } from "./HeroRoute";

const WORDS = ["slowly.", "quietly.", "properly."];

/**
 * Landing hero: full-bleed photograph, parallax on scroll, and the booking
 * search sitting on the fold.
 *
 * The search is the point of the page — a traveller should be able to start a
 * booking without scrolling once — so it is a real form wired to the stays
 * listing, not a decorative bar.
 */
export function Hero({ onOpenMap }: { onOpenMap: (stopId?: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // One control for everything that moves here: the map route and the alerts.
  const [paused, setPaused] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // The image drifts slower than the page and fades as it leaves — cheap
  // depth, and it keeps the text legible as it scrolls away.
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    // A minimum height, not a fixed one: on a short phone the hero grows to fit
    // its content rather than pushing the top of it off the screen.
    <section ref={ref} className="relative flex min-h-[max(100svh,640px)] w-full flex-col overflow-hidden">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { y: imageY }}>
        {/* Tall screens crop the photo's sides, so they need far fewer pixels.
            index.html preloads the same two files. */}
        <img
          src={photoUrl("hero-hills")}
          srcSet={`${photoUrl("hero-hills-small")} 900w, ${photoUrl("hero-hills")} 1600w`}
          sizes="(max-aspect-ratio: 3/4) 78vh, 100vw"
          alt="Tea-covered hills at first light"
          className="h-[115%] w-full object-cover"
          fetchPriority="high"
        />
        {/* Mist drifting over the upper hills: above the text, and under the
            scrims, so it never washes out what's written on the photo. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[4%] h-[30%]">
          <span className="absolute left-[-10%] top-[10%] h-28 w-[70%] animate-drift rounded-full bg-white/50 blur-3xl" />
          <span className="absolute right-[-15%] top-[45%] h-28 w-[75%] animate-drift-slow rounded-full bg-white/40 blur-3xl" />
        </div>
        {/* Two scrims: a dark top for the header, a deep bottom for the text. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/20 to-ink/75" />
      </motion.div>

      <motion.div
        className="container-page relative flex flex-1 flex-col justify-end pb-28 pt-20 sm:pb-32 sm:pt-24"
        style={reduce ? undefined : { y: contentY, opacity: fade }}
      >
        {/* Takes whatever room is free above the text. It's left out on very
            short phones, where that room belongs to the search. */}
        <HeroRoute
          paused={paused}
          onOpenMap={onOpenMap}
          className="mb-4 max-h-[320px] min-h-[96px] flex-1 sm:min-h-[130px] [@media(max-width:480px)_and_(max-height:720px)]:hidden"
        />

        <div className="flex max-w-5xl flex-wrap items-center gap-2.5">
          <motion.p
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-ink/35 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-md"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_12px_2px_rgba(218,167,93,0.8)]" />
            Vagamon · Kerala · 1,100 m
          </motion.p>
          <GeoTicker
            paused={paused}
            onTogglePause={() => setPaused((p) => !p)}
            className="basis-full sm:min-w-[320px] sm:flex-1 sm:basis-0"
          />
        </div>

        <motion.h1
          className="mt-4 max-w-4xl font-serif text-[clamp(2.6rem,7vw,5.2rem)] leading-[1.02] text-white text-balance [text-shadow:0_2px_30px_rgba(16,25,17,0.45)]"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          Travel the hills{" "}
          <span className="relative inline-block italic text-gold">
            <RotatingWord />
          </span>
        </motion.h1>

        {/* Dropped on very short phones, where the room is better spent keeping
            the search on the first screen. */}
        <motion.p
          className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg [@media(max-width:480px)_and_(max-height:720px)]:hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          Handpicked resorts, villas and homestays across Vagamon. Send a request, and pay only once the
          property says yes.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10"
        >
          <SearchBar />
        </motion.div>
      </motion.div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-7 flex justify-center"
        style={reduce ? undefined : { opacity: fade }}
      >
        <span className="flex h-11 w-7 items-start justify-center rounded-full border border-white/40 p-1.5">
          <motion.span
            className="h-2 w-1 rounded-full bg-white/80"
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}

function RotatingWord() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  if (reduce) return <>{WORDS[0]}</>;

  return (
    <motion.span
      key={index}
      className="inline-block"
      initial={{ opacity: 0, y: 18, rotateX: -60 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => {
        window.setTimeout(() => setIndex((i) => (i + 1) % WORDS.length), 2200);
      }}
    >
      {WORDS[index]}
    </motion.span>
  );
}

/**
 * The booking search. Submitting carries the dates and party size into the
 * stays listing, which pre-fills them onto the booking panel — so the details
 * typed here survive all the way to the request.
 */
function SearchBar() {
  const navigate = useNavigate();
  const today = new Date();
  const [where, setWhere] = useState("");
  const [checkIn, setCheckIn] = useState(isoDate(addDays(today, 7)));
  const [checkOut, setCheckOut] = useState(isoDate(addDays(today, 9)));
  const [guests, setGuests] = useState(2);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({ checkIn, checkOut, guests: String(guests) });
    if (where.trim()) params.set("q", where.trim());
    navigate(`/stays?${params.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      className="glass grid w-full max-w-5xl gap-2 rounded-3xl p-2.5 shadow-glow md:grid-cols-[1.4fr_1fr_1fr_auto]"
    >
      <Field icon={<MapPin className="h-4 w-4" />} label="Where">
        <input
          value={where}
          onChange={(e) => setWhere(e.target.value)}
          placeholder="Kurisumala, Chottupara…"
          className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-fg"
        />
      </Field>

      <Field icon={<CalendarDays className="h-4 w-4" />} label="Check in">
        <input
          type="date"
          value={checkIn}
          min={isoDate(today)}
          max={isoDate(addDays(today, MAX_DAYS_AHEAD))}
          onClick={openPicker}
          onChange={(e) => {
            const next = e.target.value;
            setCheckIn(next);
            // Keep the range valid: the API rejects a check-out on or before
            // check-in, or too long a stay, so fix it here, not at submit.
            if (next && (next >= checkOut || nightsBetween(next, checkOut) > MAX_NIGHTS)) {
              setCheckOut(isoDate(addDays(new Date(next), 2)));
            }
          }}
          className="w-full bg-transparent text-sm font-medium outline-none"
        />
      </Field>

      <Field icon={<CalendarDays className="h-4 w-4" />} label="Check out">
        <input
          type="date"
          value={checkOut}
          min={checkIn && isoDate(addDays(new Date(checkIn), 1))}
          max={checkIn && isoDate(addDays(new Date(checkIn), MAX_NIGHTS))}
          onClick={openPicker}
          onChange={(e) => setCheckOut(e.target.value)}
          className="w-full bg-transparent text-sm font-medium outline-none"
        />
      </Field>

      <div className="flex items-center gap-2">
        <Field icon={<Users className="h-4 w-4" />} label="Guests" className="flex-1 md:w-40">
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full bg-transparent text-sm font-medium outline-none"
          >
            {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </Field>

        <button
          type="submit"
          className="group grid h-[58px] w-[58px] shrink-0 place-items-center rounded-2xl bg-forest text-mist transition-all duration-300 ease-brand hover:bg-forest/90 md:w-16"
          aria-label="Search stays"
        >
          <Search className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
        </button>
      </div>
    </form>
  );
}

/** Opens the native date picker from anywhere on the input, not just its icon. */
function openPicker(e: React.MouseEvent<HTMLInputElement>) {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    // Older browsers (or a cross-origin frame) — the input still works normally.
  }
}

function Field({
  icon,
  label,
  children,
  className = "",
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-3 ${className}`}>
      <span className="text-tea">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-fg">
          {label}
        </span>
        {children}
      </span>
    </label>
  );
}
