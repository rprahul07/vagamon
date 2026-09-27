import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Loader2,
  MapPin,
  Minus,
  Mountain,
  Plus,
  ShieldCheck,
  Sunrise,
  Users,
  UtensilsCrossed,
  Waves,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { Badge, ErrorState, Rating, Spinner } from "../components/ui/Primitives";
import { Reveal } from "../components/ui/Reveal";
import { BackLink, FavoriteButton, NavigateLink, PausedNotice } from "../components/ui/Shared";
import { useAvailability, useCreateBooking, useHotel, useHotelReviews, useSiteSettings } from "../hooks/queries";
import { useAuth } from "../hooks/useAuth";
import { ApiError } from "../lib/api";
import { addDays, clockFromTime, inr, isoDate, longDate, nightsBetween } from "../lib/format";
import { galleryFor } from "../lib/photos";
import type { HotelDetail, RoomType } from "../lib/types";

/** Add-ons offered at booking, priced per guest — the same set as the app. */
const EXTRAS = [
  { id: "campfire", label: "Campfire evening", price: 800, icon: Flame },
  { id: "plantation", label: "Plantation walk", price: 600, icon: Mountain },
  { id: "bbq", label: "BBQ dinner", price: 1200, icon: UtensilsCrossed },
  { id: "sunrise", label: "Sunrise trek", price: 900, icon: Sunrise },
] as const;

const TAX_RATE = 0.11;

export default function StayDetail() {
  const { id = "" } = useParams();
  const { data: stay, isLoading, error, refetch } = useHotel(id);

  if (isLoading) return <div className="pt-40"><Spinner label="Opening the stay…" /></div>;
  if (error || !stay)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "This stay could not be found."} onRetry={() => refetch()} />
      </div>
    );

  return <StayView stay={stay} />;
}

function StayView({ stay }: { stay: HotelDetail }) {
  const gallery = useMemo(() => galleryFor(stay), [stay]);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const reviews = useHotelReviews(stay.id);

  const activeRooms = stay.rooms;
  const [roomId, setRoomId] = useState<string>(activeRooms[0]?.id ?? "");
  const room = activeRooms.find((r) => r.id === roomId) ?? activeRooms[0];

  return (
    <>
      {/* ------------------------------------------------------- gallery */}
      <section className="container-page pt-24">
        <div className="mb-5 flex items-center justify-between">
          <BackLink fallback="/stays" label="All stays" />
          <FavoriteButton kind="hotel" entityId={stay.id} className="shadow-soft" />
        </div>

        <div className="grid h-[420px] gap-3 overflow-hidden rounded-3xl sm:h-[520px] sm:grid-cols-4 sm:grid-rows-2">
          {gallery.slice(0, 5).map((src, i) => (
            <motion.button
              key={src + i}
              type="button"
              onClick={() => setLightbox(i)}
              className={`group relative overflow-hidden ${
                i === 0 ? "sm:col-span-2 sm:row-span-2" : "hidden sm:block"
              }`}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={src} alt={`${stay.name} photo ${i + 1}`} className="zoom-img" />
              {i === 4 && (
                <span className="absolute inset-0 grid place-items-center bg-ink/45 text-sm font-semibold text-white">
                  View all photos
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </section>

      <div className="container-page mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
        {/* ------------------------------------------------------ details */}
        <div className="min-w-0">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2">
              {stay.category && <Badge>{stay.category}</Badge>}
              {stay.poolLabel && (
                <Badge tone="gold">
                  <Waves className="h-3 w-3" />
                  {stay.poolLabel}
                </Badge>
              )}
            </div>
            <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{stay.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-fg">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-tea" />
                {stay.location}, Vagamon
              </span>
              <Rating value={stay.rating} count={stay.reviewCount} />
            </div>
          </Reveal>

          {stay.description && (
            <Reveal delay={0.05}>
              <p className="mt-8 text-[15px] leading-relaxed text-ink/80">{stay.description}</p>
            </Reveal>
          )}

          <Reveal delay={0.08}>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <Fact icon={<Clock className="h-4 w-4" />} label="Check-in" value={`From ${clockFromTime(stay.checkInTime)}`} />
              <Fact icon={<Clock className="h-4 w-4" />} label="Check-out" value={`By ${clockFromTime(stay.checkOutTime)}`} />
              <Fact icon={<ShieldCheck className="h-4 w-4" />} label="Approval" value="Host confirms first" />
            </div>
          </Reveal>

          {stay.poolType !== "none" && <PoolPanel stay={stay} />}

          {/* ---------------------------------------------------- rooms */}
          <Reveal>
            <h2 className="mt-12 font-serif text-2xl">Choose your room</h2>
          </Reveal>
          <div className="mt-5 grid gap-3">
            {activeRooms.map((r) => (
              <RoomOption key={r.id} room={r} selected={r.id === room?.id} onSelect={() => setRoomId(r.id)} />
            ))}
          </div>

          {/* ------------------------------------------------ amenities */}
          {stay.amenities.length > 0 && (
            <Reveal>
              <h2 className="mt-12 font-serif text-2xl">What this place offers</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {stay.amenities.map((a) => (
                  <li key={a.code} className="flex items-center gap-3 text-sm">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-beige text-forest">
                      <Check className="h-4 w-4" />
                    </span>
                    {a.label}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {/* --------------------------------------------------- policy */}
          {stay.cancellationPolicy && (
            <Reveal>
              <h2 className="mt-12 font-serif text-2xl">Cancellation</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-fg">{stay.cancellationPolicy}</p>
            </Reveal>
          )}

          <div className="mt-8">
            <NavigateLink name={stay.location} area="Vagamon" />
          </div>

          {/* -------------------------------------------------- reviews */}
          <Reveal>
            <h2 className="mt-12 font-serif text-2xl">Reviews</h2>
          </Reveal>
          {reviews.data && reviews.data.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {reviews.data.map((r) => (
                <div key={r.id} className="surface p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">{r.displayName}</p>
                    <Rating value={r.rating} />
                  </div>
                  {r.title && <p className="mt-2 text-sm font-medium">{r.title}</p>}
                  <p className="mt-1 text-sm text-muted-fg">{r.body}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-fg">
              No reviews yet — be the first to stay and share your experience.
            </p>
          )}
        </div>

        {/* ----------------------------------------------- booking panel */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          {room ? <BookingPanel stay={stay} room={room} onRoomChange={setRoomId} /> : null}
        </aside>
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <Lightbox images={gallery} index={lightbox} onChange={setLightbox} onClose={() => setLightbox(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------ booking */

/**
 * Collects dates, guests, room and extras, shows live availability, and sends
 * the request.
 *
 * The totals here are computed with the SAME formula the booking engine uses
 * (rate × nights, extras × guests, 11% on the sum, rounded). They're a quote,
 * not the charge: the server recomputes and the approved booking's own total
 * is what gets paid.
 */
function BookingPanel({
  stay,
  room,
  onRoomChange,
}: {
  stay: HotelDetail;
  room: RoomType;
  onRoomChange: (id: string) => void;
}) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { session } = useAuth();
  const create = useCreateBooking();
  const pause = useSiteSettings().data?.bookings;
  const paused = !!pause?.paused;

  const today = new Date();
  const [checkIn, setCheckIn] = useState(params.get("checkIn") ?? isoDate(addDays(today, 7)));
  const [checkOut, setCheckOut] = useState(params.get("checkOut") ?? isoDate(addDays(today, 9)));
  const [adults, setAdults] = useState(Math.min(Number(params.get("guests") ?? 2) || 2, room.capacity));
  const [children, setChildren] = useState(0);
  const [extras, setExtras] = useState<Set<string>>(new Set());
  const [formError, setFormError] = useState<string | null>(null);

  const guests = adults + children;
  const nights = nightsBetween(checkIn, checkOut);
  const availability = useAvailability(stay.id, checkIn, checkOut, guests);
  const roomAvail = availability.data?.find((a) => a.roomTypeId === room.id);

  // Extras are priced per guest, capped at the API's quantity limit of 20.
  const extraQty = Math.min(Math.max(guests, 1), 20);
  const subtotal = room.basePrice * nights;
  const extrasTotal = EXTRAS.filter((e) => extras.has(e.id)).reduce((s, e) => s + e.price * extraQty, 0);
  const tax = Math.round((subtotal + extrasTotal) * TAX_RATE);
  const total = subtotal + extrasTotal + tax;

  const overCapacity = guests > room.capacity;
  const soldOut = roomAvail && !roomAvail.isAvailable;

  async function submit() {
    setFormError(null);
    if (!session) {
      navigate("/signin", { state: { from: location.pathname + location.search } });
      return;
    }
    if (overCapacity) {
      setFormError(`${room.name} sleeps ${room.capacity}. Pick a larger room or fewer guests.`);
      return;
    }
    try {
      const booking = await create.mutateAsync({
        type: "hotel",
        hotelId: stay.id,
        roomTypeId: room.id,
        checkIn,
        checkOut,
        guests: { adults, children, infants: 0 },
        extras: EXTRAS.filter((e) => extras.has(e.id)).map((e) => ({
          label: e.label,
          unitPrice: e.price,
          quantity: extraQty,
        })),
      });
      navigate(`/trips/${booking.id}?requested=1`);
    } catch (e) {
      const err = e as ApiError;
      setFormError(
        err.code === "BOOKING_NOT_AVAILABLE"
          ? "Those dates just sold out for this room. Try other dates or another room."
          : err.message,
      );
    }
  }

  return (
    <motion.div
      className="surface overflow-hidden shadow-lift"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="bg-forest px-6 py-5 text-mist">
        <p className="text-xs uppercase tracking-[0.18em] text-gold">Request to book</p>
        <p className="mt-1">
          <span className="font-serif text-3xl">{inr(room.basePrice)}</span>
          <span className="text-sm text-mist/70"> / night</span>
        </p>
      </div>

      <div className="space-y-4 p-6">
        <div className="grid grid-cols-2 gap-2">
          <DateField
            label="Check in"
            value={checkIn}
            min={isoDate(today)}
            onChange={(v) => {
              setCheckIn(v);
              if (v >= checkOut) setCheckOut(isoDate(addDays(new Date(v), 1)));
            }}
          />
          <DateField
            label="Check out"
            value={checkOut}
            min={isoDate(addDays(new Date(checkIn), 1))}
            onChange={setCheckOut}
          />
        </div>

        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-fg">Room</span>
          <select value={room.id} onChange={(e) => onRoomChange(e.target.value)} className="field mt-1">
            {stay.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} · {inr(r.basePrice)} · sleeps {r.capacity}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-2xl border border-line p-3">
          <Counter label="Adults" hint="Ages 13+" value={adults} min={1} max={room.capacity} onChange={setAdults} />
          <div className="my-2 h-px bg-line" />
          <Counter label="Children" hint="Ages 2–12" value={children} min={0} max={room.capacity} onChange={setChildren} />
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-fg">Little extras · per guest</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {EXTRAS.map((e) => {
              const on = extras.has(e.id);
              const Icon = e.icon;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() =>
                    setExtras((prev) => {
                      const next = new Set(prev);
                      if (next.has(e.id)) next.delete(e.id);
                      else next.add(e.id);
                      return next;
                    })
                  }
                  className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition-all ${
                    on ? "border-forest bg-forest/5" : "border-line hover:border-forest/40"
                  }`}
                >
                  <Icon className={`mt-0.5 h-4 w-4 ${on ? "text-forest" : "text-tea"}`} />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium leading-tight">{e.label}</span>
                    <span className="text-[11px] text-muted-fg">{inr(e.price)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* live availability */}
        <AvailabilityLine
          loading={availability.isFetching}
          available={roomAvail?.minAvailable}
          soldOut={!!soldOut}
        />

        <div className="space-y-2 border-t border-line pt-4 text-sm">
          <Row label={`${inr(room.basePrice)} × ${nights} ${nights === 1 ? "night" : "nights"}`} value={inr(subtotal)} />
          {extrasTotal > 0 && <Row label={`Extras × ${extraQty} ${extraQty === 1 ? "guest" : "guests"}`} value={inr(extrasTotal)} />}
          <Row label="Taxes & fees (11%)" value={inr(tax)} />
          <div className="flex items-center justify-between border-t border-line pt-3">
            <span className="font-semibold">Total</span>
            <span className="font-serif text-2xl">{inr(total)}</span>
          </div>
        </div>

        <AnimatePresence>
          {formError && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger"
            >
              {formError}
            </motion.p>
          )}
        </AnimatePresence>

        {paused && pause && <PausedNotice message={pause.message} />}

        <button
          type="button"
          onClick={submit}
          disabled={create.isPending || !!soldOut || paused}
          className="btn-primary w-full !py-4 text-base"
        >
          {create.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
          {paused
            ? "Bookings paused"
            : soldOut
              ? "Sold out for these dates"
              : session
                ? "Request to book"
                : "Sign in to book"}
        </button>
        <p className="text-center text-xs text-muted-fg">
          You won&apos;t be charged yet. The host approves, assigns your room, then you pay.
        </p>
      </div>
    </motion.div>
  );
}

function AvailabilityLine({ loading, available, soldOut }: { loading: boolean; available?: number; soldOut: boolean }) {
  if (loading)
    return (
      <p className="flex items-center gap-2 text-xs text-muted-fg">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Checking availability…
      </p>
    );
  if (soldOut) return <p className="text-xs font-medium text-danger">No rooms of this type left for these dates.</p>;
  if (available === undefined) return null;
  return (
    <p className={`text-xs font-medium ${available <= 2 ? "text-warning" : "text-success"}`}>
      {available <= 2 ? `Only ${available} left for these dates` : `${available} rooms available for these dates`}
    </p>
  );
}

/* ---------------------------------------------------------- small bits */

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="surface flex items-center gap-3 px-4 py-3">
      <span className="text-tea">{icon}</span>
      <div>
        <p className="text-[11px] uppercase tracking-wide text-muted-fg">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

/** Shared vs private pool, spelled out — guests book on that distinction. */
function PoolPanel({ stay }: { stay: HotelDetail }) {
  const text: Record<string, string> = {
    private: "A private pool, for your stay only.",
    common: "A shared pool, open to all guests at the property.",
    both: "A private pool, plus a shared pool on the property.",
  };
  const privateRooms = stay.rooms.filter((r) => r.hasPrivatePool).map((r) => r.name);
  return (
    <Reveal>
      <div className="mt-8 flex items-start gap-4 rounded-3xl bg-gradient-to-br from-sky/25 to-beige/60 p-6">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-forest shadow-soft">
          <Waves className="h-5 w-5" />
        </span>
        <div>
          <p className="font-serif text-xl">{stay.poolLabel}</p>
          <p className="mt-1 text-sm text-ink/75">{text[stay.poolType]}</p>
          {privateRooms.length > 0 && (
            <p className="mt-2 text-xs text-muted-fg">Private pool with: {privateRooms.join(", ")}</p>
          )}
        </div>
      </div>
    </Reveal>
  );
}

function RoomOption({ room, selected, onSelect }: { room: RoomType; selected: boolean; onSelect: () => void }) {
  return (
    <motion.button
      type="button"
      layout
      onClick={onSelect}
      className={`surface flex w-full items-center gap-4 p-4 text-left transition-all ${
        selected ? "border-forest ring-4 ring-forest/10" : "hover:border-forest/40"
      }`}
    >
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
          selected ? "bg-forest text-mist" : "bg-beige text-forest"
        }`}
      >
        {selected ? <Check className="h-5 w-5" /> : <BedDouble className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-serif text-lg">
          {room.name}
          {room.hasPrivatePool && (
            <Badge tone="gold">
              <Waves className="h-3 w-3" />
              Private pool
            </Badge>
          )}
        </p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-fg">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            Sleeps {room.capacity}
          </span>
          {room.bedType && <span>{room.bedType}</span>}
          {room.description && <span>{room.description}</span>}
        </p>
      </div>
      <div className="text-right">
        <p className="font-serif text-xl">{inr(room.basePrice)}</p>
        <p className="text-[11px] text-muted-fg">per night</p>
      </div>
    </motion.button>
  );
}

function DateField({
  label,
  value,
  min,
  onChange,
}: {
  label: string;
  value: string;
  min: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block rounded-2xl border border-line px-3 py-2 focus-within:border-forest/50">
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-fg">
        <CalendarDays className="h-3.5 w-3.5" />
        {label}
      </span>
      <input
        type="date"
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 w-full bg-transparent text-sm font-medium outline-none"
      />
      <span className="sr-only">{longDate(value)}</span>
    </label>
  );
}

function Counter({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-[11px] text-muted-fg">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="grid h-8 w-8 place-items-center rounded-full border border-line transition-colors hover:border-forest disabled:opacity-30"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-semibold">{value}</span>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="grid h-8 w-8 place-items-center rounded-full border border-line transition-colors hover:border-forest disabled:opacity-30"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-fg">{label}</span>
      <span>{value}</span>
    </div>
  );
}

function Lightbox({
  images,
  index,
  onChange,
  onClose,
}: {
  images: string[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const prev = () => onChange((index - 1 + images.length) % images.length);
  const next = () => onChange((index + 1) % images.length);
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/90 p-4 backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      tabIndex={-1}
    >
      <button type="button" aria-label="Close" onClick={onClose} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <X className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Previous photo"
        onClick={(e) => { e.stopPropagation(); prev(); }}
        className="absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <AnimatePresence mode="wait">
        <motion.img
          key={images[index]}
          src={images[index]}
          alt=""
          className="max-h-[86vh] max-w-[92vw] rounded-2xl object-contain shadow-lift"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => e.stopPropagation()}
        />
      </AnimatePresence>
      <button
        type="button"
        aria-label="Next photo"
        onClick={(e) => { e.stopPropagation(); next(); }}
        className="absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
      >
        <ChevronRight className="h-6 w-6" />
      </button>
      <p className="absolute bottom-6 text-sm text-white/70">
        {index + 1} / {images.length}
      </p>
    </motion.div>
  );
}
