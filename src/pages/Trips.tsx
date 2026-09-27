import { motion } from "framer-motion";
import { CreditCard, Luggage, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { Badge, EmptyState, ErrorState, SkeletonCard } from "../components/ui/Primitives";
import { useBookings } from "../hooks/queries";
import { bookingStatusLabel, inr, paymentWindow } from "../lib/format";
import { imageFor } from "../lib/photos";
import type { Booking, BookingCategory } from "../lib/types";

const TABS: { id: BookingCategory; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
  { id: "cancelled", label: "Cancelled" },
];

export default function Trips() {
  const { data, isLoading, error, refetch } = useBookings();
  const [tab, setTab] = useState<BookingCategory>("upcoming");

  const list = (data ?? []).filter((b) => b.category === tab);
  // An approval is time-limited (the room is only held for the payment
  // window), so it gets a banner rather than waiting to be noticed in a list.
  const toPay = (data ?? []).filter((b) => b.awaitingPayment);

  return (
    <div className="container-page pb-10 pt-32">
      <p className="eyebrow">Your journeys</p>
      <h1 className="mt-1 font-serif text-4xl sm:text-5xl">Trips</h1>

      {toPay.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 overflow-hidden rounded-3xl bg-gradient-to-r from-gold/90 to-gold/60 p-6 text-[#22190A] shadow-lift"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/60">
                <CreditCard className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">
                  {toPay.length === 1 ? "Your host said yes!" : `${toPay.length} requests approved`}
                </p>
                <p className="text-sm opacity-80">Complete payment to confirm — the room is held for a limited time.</p>
              </div>
            </div>
            <Link to={`/trips/${toPay[0].id}`} className="btn bg-forest text-mist hover:bg-forest/90">
              Pay now · {inr(toPay[0].totalAmount)}
            </Link>
          </div>
        </motion.div>
      )}

      <div className="mt-8 inline-flex rounded-full bg-beige/70 p-1">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className="relative rounded-full px-5 py-2 text-sm font-semibold">
            {tab === t.id && <motion.span layoutId="trip-tab" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
            <span className={`relative ${tab === t.id ? "text-forest" : "text-muted-fg"}`}>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-8">
        {error ? (
          <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={<Luggage className="h-8 w-8" />}
            title="Nothing here yet."
            hint="Your next escape is one search away."
            action={
              <Link to="/stays" className="btn-primary mt-2">
                Explore stays
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {list.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.5 }}
              >
                <TripCard booking={b} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TripCard({ booking: b }: { booking: Booking }) {
  const label = bookingStatusLabel(b);
  const tone = b.awaitingPayment ? "gold" : b.status === "confirmed" ? "success" : b.status === "cancelled" ? "danger" : "warning";

  return (
    <Link to={`/trips/${b.id}`} className="surface group flex overflow-hidden shadow-soft transition-shadow duration-500 hover:shadow-lift">
      <div className="relative w-36 shrink-0 overflow-hidden sm:w-44">
        <img
          src={imageFor(b.type === "hotel" ? "stay" : "activity", { id: b.id, coverImageUrl: b.imageUrl })}
          alt=""
          className="zoom-img"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-lg leading-snug">{b.title}</h3>
          <Badge tone={tone}>{label}</Badge>
        </div>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-fg">
          <MapPin className="h-3.5 w-3.5" />
          {b.location}
        </p>
        <p className="mt-2 text-sm">{b.datesLabel}</p>
        {b.roomNumber && <p className="text-xs text-muted-fg">Room {b.roomNumber}</p>}
        <div className="mt-auto flex items-end justify-between pt-3">
          <span className="font-serif text-xl">{inr(b.totalAmount)}</span>
          {b.awaitingPayment && (
            <span className="text-xs font-semibold text-earth">{paymentWindow(b.paymentDueAt)}</span>
          )}
          <span className="text-xs text-muted-fg">{b.confirmationCode}</span>
        </div>
      </div>
    </Link>
  );
}
