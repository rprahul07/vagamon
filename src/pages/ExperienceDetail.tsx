import { motion } from "framer-motion";
import { Check, Clock, Loader2, MapPin, Minus, Plus, ShieldAlert, Users, X, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { Badge, ErrorState, Rating, Spinner } from "../components/ui/Primitives";
import { Reveal } from "../components/ui/Reveal";
import { BackLink, FavoriteButton, NavigateLink, PausedNotice, TestModeNote } from "../components/ui/Shared";
import { useActivity, useSiteSettings } from "../hooks/queries";
import { useAuth } from "../hooks/useAuth";
import { usePageTitle } from "../hooks/usePageTitle";
import { PaymentUnconfirmed, usePay } from "../hooks/usePay";
import { ApiError } from "../lib/api";
import { clockFromTime, inr, longDate } from "../lib/format";
import { imageFor } from "../lib/photos";
import { PaymentDismissed } from "../lib/razorpay";
import type { ActivityDetail } from "../lib/types";

/** Shown here before paying. The server works out the amount it charges. */
const GST_RATE = 0.18;

export default function ExperienceDetail() {
  const { id = "" } = useParams();
  const { data, isLoading, error, refetch } = useActivity(id);

  if (isLoading) return <div className="pt-40"><Spinner label="Opening the experience…" /></div>;
  if (!data)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "Not found."} onRetry={() => refetch()} />
      </div>
    );
  return <ExperienceView activity={data} />;
}

function ExperienceView({ activity }: { activity: ActivityDetail }) {
  usePageTitle(activity.name);
  const openSlots = activity.slots.filter((s) => s.spotsLeft > 0 && s.status === "open");
  const [slotId, setSlotId] = useState(openSlots[0]?.id ?? "");
  const slot = openSlots.find((s) => s.id === slotId);

  // Group slots by date so a week of sessions reads as a calendar, not a list.
  const byDate = useMemo(() => {
    const map = new Map<string, typeof openSlots>();
    for (const s of openSlots) map.set(s.slotDate, [...(map.get(s.slotDate) ?? []), s]);
    return [...map.entries()];
  }, [openSlots]);

  return (
    <>
      <section className="relative h-[62vh] min-h-[440px] overflow-hidden">
        <motion.img
          src={imageFor(activity)}
          alt={activity.name}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.14 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/15 to-ink/85" />
        <div className="container-page relative flex h-full flex-col justify-between pb-10 pt-24">
          <div className="flex items-center justify-between">
            <BackLink fallback="/experiences" label="All experiences" />
            <FavoriteButton kind="activity" entityId={activity.id} />
          </div>
          <div>
            <div className="flex flex-wrap gap-2">
              {activity.category && <Badge>{activity.category}</Badge>}
              {activity.difficulty && <Badge tone="gold">{activity.difficulty}</Badge>}
            </div>
            <motion.h1
              className="mt-3 max-w-3xl font-serif text-[clamp(2.2rem,5vw,3.8rem)] leading-tight text-white"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
            >
              {activity.name}
            </motion.h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {activity.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {activity.durationLabel}
              </span>
              <span className="text-white">
                <Rating value={activity.rating} count={activity.reviewCount} />
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          {activity.description && (
            <Reveal>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{activity.description}</p>
            </Reveal>
          )}

          {activity.meetingPoint && (
            <Reveal>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-beige/70 p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-forest">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-muted-fg">Meeting point</p>
                    <p className="font-semibold">{activity.meetingPoint}</p>
                  </div>
                </div>
                <NavigateLink name={activity.meetingPoint} area={activity.location} className="btn-primary" />
              </div>
            </Reveal>
          )}

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {activity.included.length > 0 && (
              <List title="What's included" items={activity.included} icon={<Check className="h-4 w-4 text-success" />} />
            )}
            {activity.excluded.length > 0 && (
              <List title="Not included" items={activity.excluded} icon={<X className="h-4 w-4 text-danger" />} />
            )}
            {activity.safety.length > 0 && (
              <List title="Safety" items={activity.safety} icon={<ShieldAlert className="h-4 w-4 text-warning" />} />
            )}
          </div>

          {activity.guide && (
            <Reveal>
              <div className="surface mt-10 flex items-center gap-4 p-5">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-forest font-serif text-lg text-mist">
                  {activity.guide.name.charAt(0)}
                </span>
                <div>
                  <p className="font-semibold">{activity.guide.name}</p>
                  <p className="text-xs text-muted-fg">{activity.guide.tagline}</p>
                </div>
              </div>
            </Reveal>
          )}

          <Reveal>
            <h2 className="mt-12 font-serif text-2xl">Pick a session</h2>
          </Reveal>
          {byDate.length === 0 ? (
            <p className="mt-3 text-sm text-muted-fg">No sessions are open right now.</p>
          ) : (
            <div className="mt-5 space-y-5">
              {byDate.map(([date, slots]) => (
                <div key={date}>
                  <p className="text-sm font-semibold">{longDate(date)}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {slots.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlotId(s.id)}
                        className={`rounded-2xl border px-4 py-2.5 text-left transition-all ${
                          s.id === slotId ? "border-forest bg-forest text-mist" : "border-line bg-white hover:border-forest/40"
                        }`}
                      >
                        <span className="block text-sm font-semibold">{clockFromTime(s.startTime)}</span>
                        <span className={`text-[11px] ${s.id === slotId ? "text-mist/75" : "text-muted-fg"}`}>
                          {s.spotsLeft} {s.spotsLeft === 1 ? "spot" : "spots"} left
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <BookPanel activity={activity} slotId={slotId} spotsLeft={slot?.spotsLeft ?? 0} slotLabel={slot ? `${longDate(slot.slotDate)} · ${clockFromTime(slot.startTime)}` : null} />
        </aside>
      </div>
    </>
  );
}

/**
 * Activities are pay-then-book: no booking exists until the payment is
 * confirmed, and the API creates it in the same step.
 */
function BookPanel({
  activity,
  slotId,
  spotsLeft,
  slotLabel,
}: {
  activity: ActivityDetail;
  slotId: string;
  spotsLeft: number;
  slotLabel: string | null;
}) {
  const { session } = useAuth();
  const pay = usePay();
  const navigate = useNavigate();
  const location = useLocation();
  const pause = useSiteSettings().data?.bookings;
  const paused = !!pause?.paused;

  const [wanted, setPeople] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const max = Math.max(1, Math.min(spotsLeft || 1, activity.maxParticipantsPerSlot));
  const people = Math.min(wanted, max);
  const subtotal = activity.price * people;
  const tax = Math.round(subtotal * GST_RATE);
  const total = subtotal + tax;

  async function book() {
    setError(null);
    if (!session) {
      navigate("/signin", { state: { from: location.pathname } });
      return;
    }
    if (!slotId) {
      setError("Pick a session first.");
      return;
    }
    setBusy(true);
    try {
      const booking = await pay(
        { booking: { type: "activity", activityId: activity.id, slotId, participants: people } },
        activity.name,
      );
      navigate(`/trips/${booking.id}`);
    } catch (e) {
      if (e instanceof PaymentDismissed)
        setError("You closed the payment window. If you did pay, the booking will show in My trips by itself.");
      else if (e instanceof PaymentUnconfirmed)
        setError("Your payment went through, but we couldn't confirm it just now. Please don't pay again: the booking will show in My trips within a few minutes.");
      else if (e instanceof ApiError && e.code === "BOOKING_NOT_AVAILABLE")
        setError("That session just filled up. Pick another time.");
      else setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="surface overflow-hidden shadow-lift">
      <div className="bg-forest px-6 py-5 text-mist">
        <p className="text-xs uppercase tracking-[0.18em] text-gold">Book this experience</p>
        <p className="mt-1">
          <span className="font-serif text-3xl">{inr(activity.price)}</span>
          <span className="text-sm text-mist/70"> / person + GST</span>
        </p>
      </div>
      <div className="space-y-4 p-6">
        <div className="rounded-2xl bg-beige/60 px-4 py-3 text-sm">
          <p className="text-[11px] uppercase tracking-wide text-muted-fg">Session</p>
          <p className="font-semibold">{slotLabel ?? "Pick a session"}</p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-line p-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-sm font-medium">
              <Users className="h-4 w-4 text-tea" />
              Participants
            </p>
            {activity.minimumAge > 0 && (
              <p className="text-[11px] text-muted-fg">Minimum age {activity.minimumAge}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Fewer"
              onClick={() => setPeople(Math.max(1, people - 1))}
              disabled={people <= 1}
              className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-forest disabled:opacity-30"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-5 text-center text-sm font-semibold">{people}</span>
            <button
              type="button"
              aria-label="More"
              onClick={() => setPeople(Math.min(max, people + 1))}
              disabled={people >= max}
              className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-forest disabled:opacity-30"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-fg">
              {inr(activity.price)} × {people}
            </span>
            <span>{inr(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-fg">GST (18%)</span>
            <span>{inr(tax)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-3">
            <span className="font-semibold">Total</span>
            <span className="font-serif text-2xl">{inr(total)}</span>
          </div>
        </div>

        {error && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

        {paused && pause && <PausedNotice message={pause.message} />}
        <TestModeNote />

        <button
          type="button"
          onClick={book}
          disabled={busy || !slotId || paused}
          className="btn-primary w-full !py-4 text-base"
        >
          {busy && <Loader2 className="h-5 w-5 animate-spin" />}
          {paused ? "Bookings paused" : !slotId ? "Pick a session above" : session ? "Pay & book" : "Sign in to book"}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-fg">
          <Zap className="h-3.5 w-3.5 shrink-0 text-gold" />
          <span>Your place is confirmed as soon as you pay.</span>
        </p>
      </div>
    </div>
  );
}

function List({ title, items, icon }: { title: string; items: string[]; icon: React.ReactNode }) {
  return (
    <Reveal>
      <h3 className="font-serif text-lg">{title}</h3>
      <ul className="mt-3 space-y-2">
        {/* Set: older catalogue rows repeated bullets; never show one twice. */}
        {[...new Set(items)].map((i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-ink/80">
            <span className="mt-0.5">{icon}</span>
            {i}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
