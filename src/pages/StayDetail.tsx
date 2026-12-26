import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Images,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Users,
  Waves,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { Badge, ErrorState, Rating, Spinner } from "../components/ui/Primitives";
import { Reveal } from "../components/ui/Reveal";
import { BackLink, FavoriteButton, NavigateLink, PausedNotice, TestModeNote } from "../components/ui/Shared";
import {
  useAvailability,
  useCreateBooking,
  useHotel,
  useHotelReviews,
  useProfile,
  useSiteSettings,
  useUpdateProfile,
} from "../hooks/queries";
import { useAuth } from "../hooks/useAuth";
import { usePageTitle } from "../hooks/usePageTitle";
import { ApiError } from "../lib/api";
import {
  addDays,
  clockFromTime,
  inr,
  isoDate,
  longDate,
  MAX_DAYS_AHEAD,
  MAX_NIGHTS,
  nightsBetween,
} from "../lib/format";
import { galleryFor, smallPhoto, type StayPhoto } from "../lib/photos";
import type { HotelDetail, RoomAvailability, RoomType } from "../lib/types";

/** What the API accepts as a phone number. */
const PHONE = /^[+\d][\d\s-]{7,19}$/;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function StayDetail() {
  const { id = "" } = useParams();
  const { data: stay, isLoading, error, refetch } = useHotel(id);

  if (isLoading) return <div className="pt-40"><Spinner label="Opening the stay…" /></div>;
  if (!stay)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "This stay could not be found."} onRetry={() => refetch()} />
      </div>
    );

  return <StayView stay={stay} />;
}

/** The room named in the link, or the first one the party fits in. */
function firstRoom(rooms: RoomType[], params: URLSearchParams): RoomType | undefined {
  const guests = Number(params.get("guests")) || 2;
  return (
    rooms.find((r) => r.id === params.get("room")) ??
    rooms.find((r) => r.capacity >= guests) ??
    [...rooms].sort((a, b) => b.capacity - a.capacity)[0]
  );
}

/** Fills the 4×2 photo grid however many photos there are. */
function tileClass(i: number, count: number): string {
  if (i === 0) return count === 1 ? "sm:col-span-4 sm:row-span-2" : "sm:col-span-2 sm:row-span-2";
  if (count === 2) return "hidden sm:block sm:col-span-2 sm:row-span-2";
  return `hidden sm:block ${count === 3 || (count === 4 && i === 1) ? "sm:col-span-2" : ""}`;
}

function StayView({ stay }: { stay: HotelDetail }) {
  usePageTitle(`${stay.name}, Vagamon`);
  const [params] = useSearchParams();
  const gallery = useMemo(() => galleryFor(stay), [stay]);
  const tiles = gallery.slice(0, 5);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const reviews = useHotelReviews(stay.reviewCount > 0 ? stay.id : "");

  const [roomId, setRoomId] = useState(() => firstRoom(stay.rooms, params)?.id ?? "");
  const room = stay.rooms.find((r) => r.id === roomId) ?? stay.rooms[0];

  return (
    <>
      {/* ------------------------------------------------------- gallery */}
      <section className="container-page pt-24">
        <div className="mb-5 flex items-center justify-between">
          <BackLink fallback="/stays" label="All stays" />
          <FavoriteButton kind="hotel" entityId={stay.id} className="shadow-soft" />
        </div>

        <div className="relative">
          <div className="grid h-[420px] gap-3 overflow-hidden rounded-3xl sm:h-[520px] sm:grid-cols-4 sm:grid-rows-2">
            {tiles.map((photo, i) => (
              <motion.button
                key={photo.src}
                type="button"
                onClick={() => setLightbox(i)}
                className={`group relative overflow-hidden ${tileClass(i, tiles.length)}`}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <img
                  src={i === 0 ? photo.src : smallPhoto(photo.src)}
                  alt={photo.caption ?? `${stay.name}, photo ${i + 1}`}
                  className="zoom-img"
                />
              </motion.button>
            ))}
          </div>
          {gallery.length > 1 && (
            <button
              type="button"
              onClick={() => setLightbox(0)}
              className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-ink shadow-soft transition-colors hover:bg-white"
            >
              <Images className="h-4 w-4" />
              {gallery.length} photos
            </button>
          )}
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
                {stay.distanceFromCenterKm !== null && ` · ${stay.distanceFromCenterKm} km from town`}
              </span>
              <Rating value={stay.rating} count={stay.reviewCount} />
            </div>
          </Reveal>

          {stay.description && (
            <Reveal delay={0.05}>
              <p className="mt-8 whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{stay.description}</p>
            </Reveal>
          )}

          <Reveal delay={0.08}>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <Fact icon={<Clock className="h-4 w-4" />} label="Check-in" value={`From ${clockFromTime(stay.checkInTime)}`} />
              <Fact icon={<Clock className="h-4 w-4" />} label="Check-out" value={`By ${clockFromTime(stay.checkOutTime)}`} />
              <Fact icon={<ShieldCheck className="h-4 w-4" />} label="Payment" value="After they confirm" />
            </div>
          </Reveal>

          {stay.poolType !== "none" && <PoolPanel stay={stay} />}

          {/* ---------------------------------------------------- rooms */}
          <Reveal>
            <h2 className="mt-12 font-serif text-2xl">Choose your room</h2>
          </Reveal>
          <div className="mt-5 grid gap-3">
            {stay.rooms.map((r) => (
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
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-fg">{stay.cancellationPolicy}</p>
            </Reveal>
          )}

          <div className="mt-8">
            <NavigateLink name={stay.name} area={stay.location} latitude={stay.latitude} longitude={stay.longitude} />
          </div>

          {/* -------------------------------------------------- reviews */}
          {reviews.data && reviews.data.length > 0 && (
            <>
              <Reveal>
                <h2 className="mt-12 font-serif text-2xl">Reviews</h2>
              </Reveal>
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
            </>
          )}
        </div>

        {/* ----------------------------------------------- booking panel */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          {room ? (
            <BookingPanel stay={stay} room={room} onRoomChange={setRoomId} />
          ) : (
            <p className="surface p-6 text-sm text-muted-fg">No rooms are on sale here right now.</p>
          )}
        </aside>
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <Lightbox photos={gallery} index={lightbox} onChange={setLightbox} onClose={() => setLightbox(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------ booking */

/** The dates in the link if they can still be booked, otherwise a weekend's worth from next week. */
function startingDates(params: URLSearchParams, today: Date) {
  const checkIn = params.get("checkIn") ?? "";
  const checkOut = params.get("checkOut") ?? "";
  const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  const usable =
    isDate(checkIn) &&
    isDate(checkOut) &&
    checkIn >= isoDate(today) &&
    checkOut > checkIn &&
    nightsBetween(checkIn, checkOut) <= MAX_NIGHTS;
  return usable ? { checkIn, checkOut } : { checkIn: isoDate(addDays(today, 7)), checkOut: isoDate(addDays(today, 9)) };
}

/**
 * Collects dates, guests and room, and sends the request.
 *
 * Nothing is priced here: the amounts come from the server, worked out the same
 * way as the booking it will make.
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
  const profile = useProfile(!!session);
  const updateProfile = useUpdateProfile();
  const create = useCreateBooking();
  const pause = useSiteSettings().data?.bookings;
  const paused = !!pause?.paused;

  const today = new Date();
  const [{ checkIn, checkOut }, setDates] = useState(() => startingDates(params, today));
  const [wantedAdults, setAdults] = useState(() => Math.max(1, Number(params.get("guests")) || 2));
  const [wantedChildren, setChildren] = useState(() => Math.max(0, Number(params.get("children")) || 0));
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Never more people than the chosen room sleeps.
  const adults = Math.min(wantedAdults, room.capacity);
  const children = Math.min(wantedChildren, room.capacity - adults);
  const tooMany = wantedAdults + wantedChildren > room.capacity;

  const availability = useAvailability(stay.id, checkIn, checkOut, adults, children);
  const quote = availability.data?.find((a) => a.roomTypeId === room.id);
  const current = !!quote && !availability.isPlaceholderData;
  const soldOut = current && quote.minAvailable === 0;

  // The property needs a way to reach its guest, so ask once if we have none.
  const needsPhone = !!session && profile.isSuccess && !profile.data.phone;
  const busy = create.isPending || updateProfile.isPending;

  async function submit() {
    setFormError(null);
    if (!session) {
      const chosen = new URLSearchParams({
        room: room.id,
        checkIn,
        checkOut,
        guests: String(adults),
        children: String(children),
      });
      navigate("/signin", { state: { from: `${location.pathname}?${chosen}` } });
      return;
    }
    if (needsPhone && !PHONE.test(phone.trim())) {
      setFormError("Add a phone number, so the property can reach you.");
      return;
    }
    try {
      if (needsPhone) await updateProfile.mutateAsync({ phone: phone.trim() });
      const booking = await create.mutateAsync({
        type: "hotel",
        hotelId: stay.id,
        roomTypeId: room.id,
        checkIn,
        checkOut,
        guests: { adults, children, infants: 0 },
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
          <span className="text-sm text-mist/70"> / night + GST</span>
        </p>
      </div>

      <div className="space-y-4 p-6">
        <div className="grid grid-cols-2 gap-2">
          <DateField
            label="Check in"
            value={checkIn}
            min={isoDate(today)}
            max={isoDate(addDays(today, MAX_DAYS_AHEAD))}
            onChange={(v) => {
              const keep = checkOut > v && nightsBetween(v, checkOut) <= MAX_NIGHTS;
              setDates({ checkIn: v, checkOut: keep ? checkOut : v && isoDate(addDays(new Date(v), 1)) });
            }}
          />
          <DateField
            label="Check out"
            value={checkOut}
            min={checkIn && isoDate(addDays(new Date(checkIn), 1))}
            max={checkIn && isoDate(addDays(new Date(checkIn), MAX_NIGHTS))}
            onChange={(v) => setDates({ checkIn, checkOut: v })}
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
          <Counter
            label="Adults"
            hint="Ages 13+"
            value={adults}
            min={1}
            max={room.capacity - children}
            onChange={setAdults}
          />
          <div className="my-2 h-px bg-line" />
          <Counter
            label="Children"
            hint="Ages 2–12"
            value={children}
            min={0}
            max={room.capacity - adults}
            onChange={setChildren}
          />
        </div>
        {tooMany && (
          <p className="text-xs text-muted-fg">
            This room sleeps {room.capacity}. For more people, choose a larger one or send a second request.
          </p>
        )}

        {needsPhone && (
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-fg">Your phone number</span>
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="field mt-1"
            />
            <span className="mt-1 block text-[11px] text-muted-fg">The property sees it once your stay is approved.</span>
          </label>
        )}

        {quote ? (
          <div className={`space-y-2 border-t border-line pt-4 text-sm ${current ? "" : "opacity-50"}`}>
            <Row
              label={`${inr(quote.basePrice)} × ${plural(quote.nights, "night")}`}
              value={inr(quote.estimatedSubtotal)}
            />
            {quote.extrasAmount > 0 && <Row label={extraGuests(quote)} value={inr(quote.extrasAmount)} />}
            <Row label={`GST (${Math.round(quote.taxRate * 100)}%)`} value={inr(quote.taxAmount)} />
            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="font-semibold">Total</span>
              <span className="font-serif text-2xl">{inr(quote.totalAmount)}</span>
            </div>
          </div>
        ) : availability.error ? (
          <p className="border-t border-line pt-4 text-sm text-muted-fg">
            {(availability.error as Error).message}{" "}
            <button type="button" onClick={() => availability.refetch()} className="font-semibold text-forest underline">
              Try again
            </button>
          </p>
        ) : (
          <p className="flex items-center gap-2 border-t border-line pt-4 text-xs text-muted-fg">
            {availability.isFetching && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {availability.isFetching ? "Checking the price…" : "Pick your dates to see the price."}
          </p>
        )}
        {soldOut && <p className="text-xs font-medium text-danger">This room is taken for these dates.</p>}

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
        <TestModeNote />

        <button
          type="button"
          onClick={submit}
          disabled={busy || !current || soldOut || paused || (!!session && profile.isLoading)}
          className="btn-primary w-full !py-4 text-base"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
          {paused
            ? "Bookings paused"
            : soldOut
              ? "Taken for these dates"
              : session
                ? "Request to book"
                : "Sign in to book"}
        </button>
        <p className="text-center text-xs text-muted-fg">
          You won&apos;t be charged yet. The property confirms your room first, and then you pay online.
        </p>
      </div>
    </motion.div>
  );
}

function extraGuests(q: RoomAvailability): string {
  const who = [
    q.extraAdults > 0 && plural(q.extraAdults, "extra adult"),
    q.extraChildren > 0 && plural(q.extraChildren, "extra child", "extra children"),
  ].filter(Boolean);
  return `${who.join(", ")} × ${plural(q.nights, "night")}`;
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
    both: "Some rooms have their own pool, and there's a shared one for everyone.",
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
  const extra = [
    room.extraAdultPrice > 0 && `extra adult ${inr(room.extraAdultPrice)}`,
    room.extraChildPrice > 0 && `extra child ${inr(room.extraChildPrice)}`,
  ].filter(Boolean);
  return (
    <motion.button
      type="button"
      layout
      onClick={onSelect}
      aria-pressed={selected}
      className={`surface grid w-full grid-cols-[88px_1fr] gap-x-4 gap-y-3 p-4 text-left transition-all sm:grid-cols-[136px_1fr_auto] ${
        selected ? "border-forest ring-4 ring-forest/10" : "hover:border-forest/40"
      }`}
    >
      <span className="relative h-24 overflow-hidden rounded-2xl bg-beige sm:h-28">
        {room.images[0] ? (
          <img src={smallPhoto(room.images[0])} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-forest">
            <BedDouble className="h-6 w-6" />
          </span>
        )}
        {selected && (
          <span className="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-forest text-mist shadow-soft">
            <Check className="h-4 w-4" />
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 font-serif text-lg leading-snug">
          {room.name}
          {room.hasPrivatePool && (
            <Badge tone="gold">
              <Waves className="h-3 w-3" />
              Private pool
            </Badge>
          )}
        </span>
        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-fg">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            Sleeps {room.capacity}
          </span>
          {room.bedType && <span>{room.bedType}</span>}
          {room.sizeSqft && <span>{room.sizeSqft} sq ft</span>}
        </span>
        {room.description && <span className="mt-2 block text-sm text-ink/75">{room.description}</span>}
      </span>
      <span className="col-start-2 sm:col-start-3 sm:row-start-1 sm:text-right">
        <span className="block font-serif text-xl">{inr(room.basePrice)}</span>
        <span className="block text-[11px] text-muted-fg">
          per night for {plural(room.baseGuests, "guest")} + GST
        </span>
        {room.capacity > room.baseGuests && extra.length > 0 && (
          <span className="mt-1 block text-[11px] text-muted-fg sm:max-w-[180px]">+ {extra.join(", ")}</span>
        )}
      </span>
    </motion.button>
  );
}

function DateField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min: string;
  max: string;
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
        max={max}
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
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: StayPhoto[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const prev = () => onChange((index - 1 + photos.length) % photos.length);
  const next = () => onChange((index + 1) % photos.length);
  const { src, caption } = photos[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/90 p-4 backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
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
          key={src}
          src={src}
          alt={caption ?? ""}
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
        {caption && `${caption} · `}
        {index + 1} / {photos.length}
      </p>
    </motion.div>
  );
}
