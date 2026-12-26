import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  IndianRupee,
  MessageSquare,
  Quote,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { BentoTile, MoreTile, PlaceCard, StayCard, TaxiCard, TrekCard } from "../components/cards/Cards";
import { GeoWatch } from "../components/home/GeoWatch";
import { Hero } from "../components/home/Hero";
import { VagamonMap } from "../components/home/VagamonMap";
import { Reveal, RevealGroup, RevealItem } from "../components/ui/Reveal";
import { ErrorState, SectionHead, SkeletonCard } from "../components/ui/Primitives";
import { useFeaturedHotels } from "../hooks/queries";
import { useExplore } from "../hooks/useExploreLinks";
import { OVERVIEW_STOP } from "../hooks/useMapStops";
import { photoUrl } from "../lib/photos";

export default function Home() {
  const stays = useFeaturedHotels();
  const { activities, places, treks, taxis } = useExplore();
  const viewpoints = places.filter((p) => p.categories.some((c) => /viewpoint/i.test(c)));
  const [mapStopId, setMapStopId] = useState(OVERVIEW_STOP.id);

  function openMap(stopId?: string) {
    setMapStopId(stopId ?? OVERVIEW_STOP.id);
    document.getElementById("map")?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <Hero onOpenMap={openMap} />

      <TrustStrip />

      {/* ---------------------------------------------------------- stays */}
      <section className="container-page pt-20" id="stays">
        <Reveal>
          <SectionHead
            eyebrow="Where to sleep"
            title="Stays worth the drive up"
            hint="Resorts, villas and homestays across the hills, with their own photos and prices."
            action={
              <Link to="/stays" className="btn-ghost">
                All stays
              </Link>
            }
          />
        </Reveal>

        {stays.error && <ErrorState message={stays.error.message} onRetry={() => stays.refetch()} />}
        <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stays.isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <RevealItem key={i}>
                <SkeletonCard tall />
              </RevealItem>
            ))}
          {stays.data?.slice(0, 6).map((s) => (
            <RevealItem key={s.id} className="h-full">
              <StayCard stay={s} />
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <HowItWorks />

      {/* ----------------------------------------------------- experiences */}
      {activities.length > 0 && (
        <section className="container-page pt-20">
          <Reveal>
            <SectionHead
              eyebrow="Things to do"
              title="Experiences in the hills"
              hint="Pick a session, pay online, and your place is booked."
              action={
                <Link to="/experiences" className="btn-ghost">
                  All experiences
                </Link>
              }
            />
          </Reveal>
          {/* A mosaic, not a grid: one lead experience spanning two rows and
              four around it — five items fill it exactly, fewer still read well. */}
          <RevealGroup className="grid auto-rows-[minmax(240px,1fr)] gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {activities.slice(0, 5).map((a, i) => (
              <RevealItem key={a.id} className={i === 0 ? "h-full sm:col-span-2 lg:row-span-2" : "h-full"}>
                <BentoTile activity={a} lead={i === 0} />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      )}

      <ParallaxQuote />

      {/* ------------------------------------------------------ viewpoints */}
      {viewpoints.length > 0 && (
        <section className="container-page pt-4">
          <Reveal>
            <SectionHead
              eyebrow="Worth the climb"
              title="Viewpoints above the cloud line"
              action={
                <Link to="/places" className="btn-ghost">
                  All places
                </Link>
              }
            />
          </Reveal>
          <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {viewpoints.slice(0, 3).map((p) => (
              <RevealItem key={p.id} className="h-full">
                <PlaceCard place={p} />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      )}

      <VagamonMap activeId={mapStopId} onSelect={setMapStopId} />
      <GeoWatch />

      {/* -------------------------------------------------------- trekking */}
      {treks.length > 0 && (
        <section className="container-page pt-20">
          <Reveal>
            <SectionHead
              eyebrow="On foot"
              title="Guided treks"
              hint="Every trek lists where you meet, how long it takes and what it costs per person."
              action={
                <Link to="/trekking" className="btn-ghost">
                  All treks
                </Link>
              }
            />
          </Reveal>
          <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {treks.slice(0, 5).map((t) => (
              <RevealItem key={t.id} className="h-full">
                <TrekCard trek={t} />
              </RevealItem>
            ))}
            {/* Close an uneven row with a way onward instead of a blank cell. */}
            {Math.min(treks.length, 5) % 3 !== 0 && (
              <RevealItem className="h-full">
                <MoreTile
                  to="/trekking"
                  title="Every trail"
                  hint="Guided treks and self-led trails: meeting points, timings and what each costs."
                  image={photoUrl("place-kurisumala")}
                />
              </RevealItem>
            )}
          </RevealGroup>
        </section>
      )}

      {/* ------------------------------------------------------------ taxi */}
      {taxis.length > 0 && (
        <section className="container-page pt-20">
          <Reveal>
            <SectionHead
              eyebrow="Getting around"
              title="Taxis, jeeps and airport runs"
              hint="Indicative fares from the local stands. Call to book: hill taxis are arranged by phone."
              action={
                <Link to="/taxi" className="btn-ghost">
                  All operators
                </Link>
              }
            />
          </Reveal>
          <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {taxis.slice(0, 3).map((t) => (
              <RevealItem key={t.id} className="h-full">
                <TaxiCard taxi={t} />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      )}

      <ClosingCta />
    </>
  );
}

/* ------------------------------------------------------------------ bits */

function TrustStrip() {
  const items = [
    { icon: <IndianRupee className="h-5 w-5" />, label: "The full price first", hint: "GST shown before you send a request" },
    { icon: <ShieldCheck className="h-5 w-5" />, label: "Host-approved", hint: "The property confirms every request" },
    { icon: <CreditCard className="h-5 w-5" />, label: "Pay after approval", hint: "Nothing is charged before that" },
    { icon: <MessageSquare className="h-5 w-5" />, label: "Ask before you pay", hint: "Message the property from your trip" },
  ];
  return (
    <section className="container-page -mt-14 relative z-10">
      <Reveal>
        <div className="surface grid gap-4 p-6 shadow-lift sm:grid-cols-2 lg:grid-cols-4">
          {items.map((i) => (
            <div key={i.label} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-beige text-forest">
                {i.icon}
              </span>
              <div>
                <p className="text-sm font-semibold">{i.label}</p>
                <p className="text-xs text-muted-fg">{i.hint}</p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/**
 * The booking model, stated plainly.
 *
 * This platform is request-first — the host approves before any money moves —
 * which is unusual enough that hiding it would cause
 * "why haven't I been charged?" support tickets.
 */
function HowItWorks() {
  const steps = [
    {
      icon: <CalendarCheck className="h-5 w-5" />,
      title: "Send a request",
      body: "Pick your dates and room. You see the full price, and nothing is charged.",
    },
    {
      icon: <BadgeCheck className="h-5 w-5" />,
      title: "The property approves",
      body: "They check the room is free for your dates and hold it for you.",
    },
    {
      icon: <CreditCard className="h-5 w-5" />,
      title: "Pay to confirm",
      body: "Pay online before the deadline shown on your trip, and the stay is yours.",
    },
  ];

  return (
    <section className="container-page pt-24">
      <Reveal>
        <div className="overflow-hidden rounded-3xl bg-forest text-mist">
          <div className="grid lg:grid-cols-[1.1fr_1fr]">
            <div className="p-10 sm:p-14">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">How booking works</p>
              <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
                Request first. Pay once a human says yes.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-mist/75">
                No instant-book roulette and no charge for a room that turns out to be taken.
              </p>

              <ol className="mt-10 space-y-7">
                {steps.map((s, i) => (
                  <motion.li
                    key={s.title}
                    className="flex gap-4"
                    initial={{ opacity: 0, x: -18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-mist/10 text-gold">
                      {s.icon}
                    </span>
                    <div>
                      <p className="font-semibold">
                        <span className="mr-2 text-gold">{String(i + 1).padStart(2, "0")}</span>
                        {s.title}
                      </p>
                      <p className="mt-1 text-sm text-mist/70">{s.body}</p>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>

            <div className="relative min-h-[320px]">
              <img
                src={photoUrl("hero-mist")}
                alt="Mist rolling over the Vagamon hills"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/40 to-transparent" />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function ParallaxQuote() {
  return (
    <section className="relative mt-24 h-[46vh] min-h-[340px] overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-fixed bg-center"
        style={{ backgroundImage: `url(${photoUrl("texture-tea-leaves")})` }}
      />
      <div className="absolute inset-0 bg-ink/55" />
      <div className="container-page relative flex h-full flex-col items-center justify-center text-center">
        <Reveal>
          <Quote className="mx-auto h-7 w-7 text-gold" />
          <p className="mx-auto mt-5 max-w-3xl font-serif text-[clamp(1.5rem,3.4vw,2.6rem)] leading-snug text-white text-balance">
            “The hills don't hurry, and neither should you.”
          </p>
          <p className="mt-4 text-xs uppercase tracking-[0.22em] text-white/60">Vagamon, 1,100 m</p>
        </Reveal>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="container-page pt-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl">
          <img
            src={photoUrl("hero-road")}
            alt="A road curving through the Vagamon hills"
            loading="lazy"
            className="h-[380px] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/40 to-ink/20" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <h2 className="max-w-2xl font-serif text-[clamp(1.9rem,4vw,3rem)] leading-tight text-white text-balance">
              Your next quiet weekend starts with one request.
            </h2>
            <Link to="/stays" className="btn-gold mt-8">
              Find a stay
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
