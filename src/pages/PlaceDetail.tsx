import { motion } from "framer-motion";
import { MapPin, Sun, Ticket } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { StayCard } from "../components/cards/Cards";
import { Badge, ErrorState, Rating, Spinner } from "../components/ui/Primitives";
import { Reveal, RevealGroup, RevealItem } from "../components/ui/Reveal";
import { BackLink, FavoriteButton, NavigateLink } from "../components/ui/Shared";
import { useDestination, useFeaturedHotels } from "../hooks/queries";
import { inr } from "../lib/format";
import { imageFor } from "../lib/photos";

const FALLBACK_HIGHLIGHTS = [
  "Best at sunrise for the golden light",
  "Carry water — stalls are few on the trail",
  "Good for photography and quiet walks",
];

export default function PlaceDetail() {
  const { id = "" } = useParams();
  const { data: place, isLoading, error, refetch } = useDestination(id);
  const stays = useFeaturedHotels();

  if (isLoading) return <div className="pt-40"><Spinner label="Opening the place…" /></div>;
  if (error || !place)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "Not found."} onRetry={() => refetch()} />
      </div>
    );

  const highlights = place.highlights.length > 0 ? place.highlights : FALLBACK_HIGHLIGHTS;
  const fee = place.entryFee;

  return (
    <>
      <section className="relative h-[70vh] min-h-[460px] overflow-hidden">
        <motion.img
          src={imageFor("place", place)}
          alt={place.name}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.14 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/10 to-ink/85" />
        <div className="container-page relative flex h-full flex-col justify-between pb-12 pt-24">
          <div className="flex items-center justify-between">
            <BackLink fallback="/places" label="All places" />
            <FavoriteButton kind="destination" entityId={place.id} />
          </div>
          <div>
            <div className="flex flex-wrap gap-2">
              {place.categories.map((c) => (
                <Badge key={c}>{c}</Badge>
              ))}
            </div>
            <motion.h1
              className="mt-3 font-serif text-[clamp(2.4rem,6vw,4.4rem)] leading-tight text-white"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              {place.name}
            </motion.h1>
            {place.shortDescription && <p className="mt-2 max-w-xl text-white/85">{place.shortDescription}</p>}
          </div>
        </div>
      </section>

      <div className="container-page mt-12 grid gap-12 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <Reveal>
            <p className="text-[15px] leading-relaxed text-ink/80">
              {place.fullDescription ?? place.shortDescription}
            </p>
          </Reveal>

          <Reveal>
            <h2 className="mt-10 font-serif text-2xl">Good to know</h2>
            <ul className="mt-4 space-y-3">
              {highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold" />
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="surface space-y-4 p-6 shadow-lift">
            <Info icon={<MapPin className="h-4 w-4" />} label="Distance" value={place.distanceLabel ? `${place.distanceLabel} from town` : place.location} />
            <Info icon={<Sun className="h-4 w-4" />} label="Best time" value={place.bestTimeToVisit ?? "Any time"} />
            <Info icon={<Ticket className="h-4 w-4" />} label="Entry" value={fee && fee > 0 ? `${inr(fee)} per person` : "Free — no ticket needed"} />
            <div className="flex items-center justify-between border-t border-line pt-4">
              <Rating value={place.rating} count={place.reviewCount} />
            </div>
            <NavigateLink
              name={place.name}
              area={place.location}
              latitude={place.latitude}
              longitude={place.longitude}
              className="btn-primary w-full"
            />
            <Link to="/stays" className="btn-ghost w-full">
              Stays nearby
            </Link>
          </div>
        </aside>
      </div>

      {stays.data && stays.data.length > 0 && (
        <section className="container-page pt-20">
          <Reveal>
            <h2 className="font-serif text-3xl">Stay close by</h2>
          </Reveal>
          <RevealGroup className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stays.data.slice(0, 3).map((s) => (
              <RevealItem key={s.id} className="h-full">
                <StayCard stay={s} />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      )}
    </>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-beige text-forest">{icon}</span>
      <div>
        <p className="text-[11px] uppercase tracking-wide text-muted-fg">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
