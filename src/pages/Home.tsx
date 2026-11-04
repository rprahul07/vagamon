import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  Footprints,
  MessageSquare,
  Quote,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { BentoTile, MoreTile, PlaceCard, StayCard, TaxiCard, TrekCard } from "../components/cards/Cards";
import { GeoWatch } from "../components/home/GeoWatch";
import { Hero } from "../components/home/Hero";
import { VagamonMap } from "../components/home/VagamonMap";
import { Reveal, RevealGroup, RevealItem } from "../components/ui/Reveal";
import { SectionHead, SkeletonCard } from "../components/ui/Primitives";
import { useActivities, useDestinations, useFeaturedHotels, useTaxis } from "../hooks/queries";
import { OVERVIEW_STOP } from "../hooks/useMapStops";
import { photoUrl } from "../lib/photos";

export default function Home() {
  const stays = useFeaturedHotels();
  const activities = useActivities();
  const viewpoints = useDestinations("viewpoint");
  const treks = useActivities("trekking");
  const taxis = useTaxis();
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
            hint="Homestays, treehouses and estate villas — each one hosted by someone who lives here."
            action={
              <Link to="/stays" className="btn-ghost">
                All stays
              </Link>
            }
          />
        </Reveal>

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
      <section className="container-page pt-20">
        <Reveal>
          <SectionHead
            eyebrow="Things to do"
            title="Experiences led by locals"
            hint="Paragliding over the meadows, silent walks in the pines, coffee crawls through the estates."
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
          {activities.isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <RevealItem key={i}>
                <SkeletonCard />
              </RevealItem>
            ))}
          {activities.data?.slice(0, 5).map((a, i) => (
            <RevealItem key={a.id} className={i === 0 ? "h-full sm:col-span-2 lg:row-span-2" : "h-full"}>
              <BentoTile activity={a} lead={i === 0} />
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <ParallaxQuote />

      {/* ------------------------------------------------------ viewpoints */}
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
          {viewpoints.data?.slice(0, 3).map((p) => (
            <RevealItem key={p.id} className="h-full">
              <PlaceCard place={p} />
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <VagamonMap activeId={mapStopId} onSelect={setMapStopId} />
      <GeoWatch />

      {/* -------------------------------------------------------- trekking */}
      <section className="container-page pt-20">
        <Reveal>
          <SectionHead
            eyebrow="On foot"
            title="Treks, with a guide who knows the weather"
            hint="Every trek lists where you meet, how long it takes and what it costs per person."
            action={
              <Link to="/trekking" className="btn-ghost">
                All treks
              </Link>
            }
          />
        </Reveal>
        <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {treks.data?.slice(0, 5).map((t) => (
            <RevealItem key={t.id} className="h-full">
              <TrekCard trek={t} />
            </RevealItem>
          ))}
          {/* Close an uneven row with a way onward instead of a blank cell. */}
          {treks.data && Math.min(treks.data.length, 5) % 3 !== 0 && (
            <RevealItem className="h-full">
              <MoreTile
                to="/trekking"
                title="Every trail, mapped"
                hint="Guided treks and self-led trails — meeting points, timings and what each costs."
                image={photoUrl("place-kurisumala")}
              />
            </RevealItem>
          )}
        </RevealGroup>
      </section>

      {/* ------------------------------------------------------------ taxi */}
      <section className="container-page pt-20">
        <Reveal>
          <SectionHead
            eyebrow="Getting around"
            title="Taxis, jeeps and airport runs"
            hint="Indicative fares from the local stands. Call to book — hill taxis are arranged by phone."
            action={
              <Link to="/taxi" className="btn-ghost">
                All operators
              </Link>
            }
          />
        </Reveal>
        <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {taxis.data?.slice(0, 3).map((t) => (
            <RevealItem key={t.id} className="h-full">
              <TaxiCard taxi={t} />
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <Testimonials />
      <ClosingCta />
    </>
  );
}

/* ------------------------------------------------------------------ bits */

function TrustStrip() {
  const items = [
    { icon: <ShieldCheck className="h-5 w-5" />, label: "Host-approved", hint: "A real person confirms every stay" },
    { icon: <CreditCard className="h-5 w-5" />, label: "Pay after approval", hint: "Nothing charged until you're in" },
    { icon: <MessageSquare className="h-5 w-5" />, label: "Talk to your host", hint: "In-app chat on every booking" },
    { icon: <BadgeCheck className="h-5 w-5" />, label: "Local guides", hint: "Verified operators across Vagamon" },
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
 * This platform is request-first — the host approves and assigns a room before
 * any money moves — which is unusual enough that hiding it would cause
 * "why haven't I been charged?" support tickets.
 */
function HowItWorks() {
  const steps = [
    {
      icon: <CalendarCheck className="h-5 w-5" />,
      title: "Send a request",
      body: "Pick your dates and room. Nothing is charged — the host sees it straight away.",
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: "The host approves",
      body: "They confirm availability and assign you an actual room number.",
    },
    {
      icon: <CreditCard className="h-5 w-5" />,
      title: "Pay to confirm",
      body: "You get a payment link with a deadline. Pay, and the ticket is yours.",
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

function Testimonials() {
  const quotes = [
    {
      name: "Ananya I.",
      trip: "Misthaven Treehouse · 2 nights",
      body: "The host messaged before we arrived to say the mist would roll in by 5. It did. Best evening of the trip.",
    },
    {
      name: "Rahul M.",
      trip: "Sunrise trek to Kolahalamedu",
      body: "Booked at 9pm, approved by 9:20, paid and done. The guide met us exactly where the app said.",
    },
    {
      name: "Devika S.",
      trip: "Cloudsong Villa · private pool",
      body: "Being told up front it was a private pool and not a shared one is the reason I booked here.",
    },
  ];

  return (
    <section className="container-page pt-24">
      <Reveal>
        <SectionHead eyebrow="From travellers" title="Quietly, people keep coming back" />
      </Reveal>
      <RevealGroup className="grid gap-6 md:grid-cols-3">
        {quotes.map((q) => (
          <RevealItem key={q.name} className="h-full">
            <figure className="surface flex h-full flex-col p-7 shadow-soft">
              <Quote className="h-6 w-6 text-gold" />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/85">{q.body}</blockquote>
              <figcaption className="mt-6 border-t border-line pt-4">
                <p className="text-sm font-semibold">{q.name}</p>
                <p className="text-xs text-muted-fg">{q.trip}</p>
              </figcaption>
            </figure>
          </RevealItem>
        ))}
      </RevealGroup>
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
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/stays" className="btn-gold">
                Find a stay
              </Link>
              <Link to="/trekking" className="btn-ghost !border-white/30 !bg-white/10 !text-white hover:!bg-white/20">
                <Footprints className="h-4 w-4" />
                Browse treks
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
