import { motion } from "framer-motion";
import { Clock, Footprints, MapPin, Mountain, Phone, Users, Waves } from "lucide-react";
import { Link } from "react-router-dom";

import { inr } from "../../lib/format";
import { imageFor, smallPhoto } from "../../lib/photos";
import type { Activity, Destination, Hotel, TaxiService } from "../../lib/types";
import { Badge, Rating } from "../ui/Primitives";

const hover = { y: -6, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } };

/**
 * [query] carries the dates/guests picked on the landing search through to the
 * stay page, so the booking panel opens already filled in.
 */
export function StayCard({ stay, query }: { stay: Hotel; query?: string }) {
  return (
    <motion.article whileHover={hover} className="group h-full">
      <Link
        to={`/stays/${stay.id}${query ? `?${query}` : ""}`}
        className="surface flex h-full flex-col overflow-hidden shadow-soft transition-shadow duration-500 hover:shadow-lift"
      >
        <div className="relative h-56 overflow-hidden">
          <img src={smallPhoto(imageFor(stay))} alt={stay.name} loading="lazy" className="zoom-img" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink/60 to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            {stay.category && <Badge>{stay.category}</Badge>}
            {stay.poolLabel && (
              <Badge tone="gold">
                <Waves className="h-3 w-3" />
                {stay.poolLabel}
              </Badge>
            )}
          </div>
          <div className="absolute bottom-4 left-4 flex items-center gap-1.5 text-xs font-medium text-white/90">
            <MapPin className="h-3.5 w-3.5" />
            {stay.location}
            {stay.distanceFromCenterKm !== null && ` · ${stay.distanceFromCenterKm} km from town`}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-serif text-xl leading-snug">{stay.name}</h3>
            <Rating value={stay.rating} count={stay.reviewCount} />
          </div>
          <div className="mt-auto flex items-end justify-between pt-5">
            <p className="text-sm text-muted-fg">
              <span className="font-serif text-2xl text-ink">{inr(stay.startingPrice)}</span> / night + GST
            </p>
            <span className="text-sm font-semibold text-forest transition-transform duration-300 group-hover:translate-x-1">
              View →
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <motion.article whileHover={hover} className="group h-full">
      <Link
        to={`/experiences/${activity.id}`}
        className="surface flex h-full flex-col overflow-hidden shadow-soft transition-shadow duration-500 hover:shadow-lift"
      >
        <div className="relative h-52 overflow-hidden">
          <img src={imageFor(activity)} alt={activity.name} loading="lazy" className="zoom-img" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/55 to-transparent" />
          {activity.category && (
            <span className="absolute left-4 top-4">
              <Badge>{activity.category}</Badge>
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-serif text-lg leading-snug">{activity.name}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-fg">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-tea" />
              {activity.durationLabel}
            </span>
            {activity.difficulty && (
              <span className="inline-flex items-center gap-1.5">
                <Mountain className="h-3.5 w-3.5 text-tea" />
                {activity.difficulty}
              </span>
            )}
          </div>
          <div className="mt-auto flex items-end justify-between pt-5">
            <p className="text-sm text-muted-fg">
              <span className="font-serif text-xl text-ink">{inr(activity.price)}</span> / person
            </p>
            <Rating value={activity.rating} />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function PlaceCard({ place }: { place: Destination }) {
  const fee = place.entryFee;
  return (
    <motion.article whileHover={hover} className="group h-full">
      <Link
        to={`/places/${place.id}`}
        className="surface flex h-full flex-col overflow-hidden shadow-soft transition-shadow duration-500 hover:shadow-lift"
      >
        <div className="relative h-52 overflow-hidden">
          <img src={imageFor(place)} alt={place.name} loading="lazy" className="zoom-img" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/55 to-transparent" />
          <span className="absolute left-4 top-4">
            <Badge>{place.categories[0] ?? "Place"}</Badge>
          </span>
          {place.distanceLabel && (
            <span className="absolute bottom-4 left-4 text-xs font-medium text-white/90">
              {place.distanceLabel} from town
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-serif text-lg leading-snug">{place.name}</h3>
            <span className="shrink-0 text-sm font-semibold text-forest">
              {fee === null ? null : fee > 0 ? inr(fee) : "Free"}
            </span>
          </div>
          {place.shortDescription && (
            <p className="mt-2 line-clamp-2 text-sm text-muted-fg">{place.shortDescription}</p>
          )}
          <div className="mt-auto pt-4">
            <Rating value={place.rating} />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

/** A guided trek: the place details and the price a trekker books on. */
export function TrekCard({ trek }: { trek: Activity }) {
  return (
    <motion.article whileHover={hover} className="group h-full">
      <Link
        to={`/experiences/${trek.id}`}
        className="surface flex h-full flex-col overflow-hidden shadow-soft transition-shadow duration-500 hover:shadow-lift"
      >
        <div className="relative h-48 overflow-hidden">
          <img src={imageFor(trek)} alt={trek.name} loading="lazy" className="zoom-img" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/60 to-transparent" />
          <span className="absolute left-4 top-4 flex gap-2">
            <Badge tone="forest">
              <Footprints className="h-3 w-3" />
              Trek
            </Badge>
            {trek.difficulty && <Badge>{trek.difficulty}</Badge>}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <h3 className="font-serif text-lg leading-snug">{trek.name}</h3>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-fg">
            <MapPin className="h-3.5 w-3.5 text-tea" />
            {trek.meetingPoint ? `Meets at ${trek.meetingPoint}` : trek.location}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-fg">
            <Clock className="h-3.5 w-3.5 text-tea" />
            {trek.durationLabel}
          </p>
          <div className="mt-auto flex items-end justify-between pt-4">
            <p className="text-sm text-muted-fg">
              <span className="font-serif text-xl text-ink">{inr(trek.price)}</span> / person
            </p>
            <span className="text-sm font-semibold text-forest transition-transform duration-300 group-hover:translate-x-1">
              Book →
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function TaxiCard({ taxi }: { taxi: TaxiService }) {
  return (
    <motion.article whileHover={hover} className="surface flex h-full flex-col p-5 shadow-soft">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest text-mist">
          <Users className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg leading-snug">{taxi.name}</h3>
          <p className="mt-0.5 text-xs text-muted-fg">
            {taxi.vehicleLabel} · {taxi.seats} seats{taxi.vehicleModel ? ` · ${taxi.vehicleModel}` : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wide text-muted-fg">from</p>
          <p className="font-serif text-xl">{inr(taxi.startingFare)}</p>
          <p className="text-[11px] text-muted-fg">₹{taxi.perKmRate}/km</p>
        </div>
      </div>

      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-fg">
        <MapPin className="h-3.5 w-3.5 text-tea" />
        Stand: {taxi.standLocation}
        {taxi.is24x7 && <span className="ml-1 text-success">· 24×7</span>}
      </p>

      {taxi.routes.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-line pt-4">
          {taxi.routes.slice(0, 3).map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                {r.destination}
                <span className="ml-2 text-xs text-muted-fg">~{r.distanceKm} km</span>
              </span>
              <span className="shrink-0 font-semibold">{inr(r.fare)}</span>
            </li>
          ))}
        </ul>
      )}

      {taxi.phone && (
        <a href={`tel:${taxi.phone.replace(/[^0-9+]/g, "")}`} className="btn-primary mt-5 w-full">
          <Phone className="h-4 w-4" />
          Call to book
        </a>
      )}
    </motion.article>
  );
}

/**
 * Full-bleed photo tile for the landing page's experience mosaic. The lead
 * tile spans two rows, so the copy scales up with it.
 */
export function BentoTile({ activity, lead = false }: { activity: Activity; lead?: boolean }) {
  return (
    <motion.article whileHover={{ scale: 1.012 }} transition={{ duration: 0.4 }} className="group h-full">
      <Link
        to={`/experiences/${activity.id}`}
        className={`relative flex h-full flex-col justify-end overflow-hidden rounded-3xl shadow-soft transition-shadow duration-500 hover:shadow-lift ${
          lead ? "min-h-[420px]" : "min-h-[240px]"
        }`}
      >
        <img
          src={imageFor(activity)}
          alt={activity.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-brand group-hover:scale-[1.08]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
        {activity.category && (
          <span className="absolute left-5 top-5">
            <Badge>{activity.category}</Badge>
          </span>
        )}
        <div className="relative p-6 text-white">
          <h3 className={`font-serif leading-tight ${lead ? "text-3xl sm:text-4xl" : "text-xl"}`}>{activity.name}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/80">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {activity.durationLabel}
            </span>
            {activity.difficulty && (
              <span className="inline-flex items-center gap-1.5">
                <Mountain className="h-3.5 w-3.5" />
                {activity.difficulty}
              </span>
            )}
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-sm text-white/80">
              <span className={`font-serif text-white ${lead ? "text-3xl" : "text-2xl"}`}>{inr(activity.price)}</span> / person
            </p>
            <span className="translate-x-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-all duration-300 group-hover:bg-gold group-hover:text-[#22190A]">
              Book →
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

/** Closing tile that fills an uneven grid row with a way onward. */
export function MoreTile({ to, title, hint, image }: { to: string; title: string; hint: string; image: string }) {
  return (
    <motion.article whileHover={hover} className="group h-full">
      <Link
        to={to}
        className="relative flex h-full min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl bg-forest shadow-soft"
      >
        <img
          src={image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity transition-transform duration-[1400ms] ease-brand group-hover:scale-[1.08]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/60 to-forest/10" />
        <div className="relative p-7 text-mist">
          <p className="eyebrow !text-gold">Keep exploring</p>
          <h3 className="mt-2 font-serif text-3xl leading-tight">{title}</h3>
          <p className="mt-2 text-sm text-mist/75">{hint}</p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-[#22190A] transition-transform duration-300 group-hover:translate-x-1">
            See all →
          </span>
        </div>
      </Link>
    </motion.article>
  );
}
