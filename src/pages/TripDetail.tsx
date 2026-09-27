import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  CalendarCheck,
  Check,
  CreditCard,
  Hourglass,
  Loader2,
  MessageSquare,
  Phone,
  PhoneOff,
  PartyPopper,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { Badge, ErrorState, Spinner } from "../components/ui/Primitives";
import { BackLink } from "../components/ui/Shared";
import {
  createPaymentOrder,
  keys,
  useBooking,
  useCancelBooking,
  useProfile,
  verifyStayPayment,
} from "../hooks/queries";
import { useAuth } from "../hooks/useAuth";
import { ApiError } from "../lib/api";
import { bookingStatusLabel, inr, longDate, paymentWindow } from "../lib/format";
import { imageFor } from "../lib/photos";
import { openCheckout, PaymentDismissed, preloadCheckout } from "../lib/razorpay";
import type { BookingDetail } from "../lib/types";

export default function TripDetail() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const { data, isLoading, error, refetch } = useBooking(id);

  if (isLoading) return <div className="pt-40"><Spinner label="Opening your trip…" /></div>;
  if (error || !data)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "Trip not found."} onRetry={() => refetch()} />
      </div>
    );

  return <TripView booking={data} justRequested={params.get("requested") === "1"} />;
}

function TripView({ booking: b, justRequested }: { booking: BookingDetail; justRequested: boolean }) {
  const isStay = b.type === "hotel";
  const label = bookingStatusLabel(b);
  const cancellable = b.status === "pending" || b.status === "confirmed";

  return (
    <div className="container-page pb-10 pt-28">
      <BackLink fallback="/trips" label="All trips" />

      <AnimatePresence>
        {justRequested && b.awaitingApproval && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mt-6 flex items-center gap-4 rounded-3xl bg-forest p-6 text-mist shadow-lift"
          >
            <motion.span
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold text-[#22190A]"
              initial={{ rotate: -20, scale: 0.6 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
            >
              <PartyPopper className="h-6 w-6" />
            </motion.span>
            <div>
              <p className="font-serif text-xl">Request sent to {b.title}</p>
              <p className="text-sm text-mist/75">
                Nothing's been charged. You'll be notified the moment the host approves and assigns your room.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <div className="relative h-72 overflow-hidden rounded-3xl">
            <img
              src={imageFor(isStay ? "stay" : "activity", { id: b.id, coverImageUrl: b.imageUrl })}
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <Badge tone={b.awaitingPayment ? "gold" : b.status === "confirmed" ? "success" : "neutral"}>{label}</Badge>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl">{b.title}</h1>
              <p className="text-sm text-white/80">
                {b.datesLabel} · {b.guests} {b.guests === 1 ? "guest" : "guests"} · {b.confirmationCode}
              </p>
            </div>
          </div>

          {isStay && <Timeline booking={b} />}

          {b.hostNote && (
            <div className="mt-6 rounded-2xl border border-line bg-white p-5">
              <p className="text-[11px] uppercase tracking-wide text-muted-fg">A note from your host</p>
              <p className="mt-1 text-sm">{b.hostNote}</p>
            </div>
          )}
          {b.rejectionReason && (
            <div className="mt-6 rounded-2xl bg-danger/10 p-5 text-sm text-danger">
              <p className="font-semibold">The host couldn&apos;t take this booking.</p>
              <p className="mt-1">{b.rejectionReason} You were not charged.</p>
            </div>
          )}

          <div className="surface mt-6 p-6">
            <h2 className="font-serif text-xl">Price breakdown</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {groupItems(b).map((i) => (
                <li key={i.label} className="flex justify-between gap-4">
                  <span className="text-muted-fg">{i.label}</span>
                  <span>{inr(i.amount)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-4">
                <span className="text-muted-fg">Taxes & fees</span>
                <span>{inr(b.taxAmount)}</span>
              </li>
              <li className="flex items-center justify-between border-t border-line pt-3">
                <span className="font-semibold">Total</span>
                <span className="font-serif text-2xl">{inr(b.totalAmount)}</span>
              </li>
            </ul>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          {b.awaitingPayment && <PayNow booking={b} />}
          {isStay && <ContactHost booking={b} />}
          {cancellable && <CancelButton booking={b} />}
        </aside>
      </div>
    </div>
  );
}

/** Collapses one-row-per-night into "Garden Room × 2 nights". */
function groupItems(b: BookingDetail) {
  const groups = new Map<string, { label: string; amount: number; count: number }>();
  for (const item of b.items) {
    const key = `${item.type}:${item.label}`;
    const g = groups.get(key) ?? { label: item.label, amount: 0, count: 0 };
    g.amount += item.amount;
    g.count += item.type === "room_night" ? 1 : item.quantity;
    groups.set(key, g);
  }
  return [...groups.values()].map((g) => ({
    label: g.count > 1 ? `${g.label} × ${g.count}` : g.label,
    amount: g.amount,
  }));
}

/** Requested → approved (room assigned) → paid, as the host flow defines it. */
function Timeline({ booking: b }: { booking: BookingDetail }) {
  const declined = b.approvalStatus === "rejected";
  const approved = b.approvalStatus === "approved" || b.status === "confirmed" || b.status === "completed";
  const paid = b.status === "confirmed" || b.status === "completed";

  const steps = [
    { icon: CalendarCheck, title: "Request sent", body: longDate(b.createdAt), done: true },
    {
      icon: declined ? X : approved ? BedDouble : Hourglass,
      title: declined ? "Declined by host" : approved ? `Approved${b.roomNumber ? ` · Room ${b.roomNumber}` : ""}` : "Waiting on the host",
      body: declined ? "No charge was made" : approved ? "Your room is assigned" : "Usually within a few hours",
      done: approved || declined,
      danger: declined,
    },
    {
      icon: paid ? Check : CreditCard,
      title: paid ? "Paid · confirmed" : "Payment",
      body: paid ? "Your stay is confirmed" : approved ? paymentWindow(b.paymentDueAt) : "Unlocks after approval",
      done: paid,
    },
  ];

  return (
    <ol className="mt-8 grid gap-3 sm:grid-cols-3">
      {steps.map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.li
            key={s.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1 }}
            className={`rounded-2xl border p-4 ${
              s.danger ? "border-danger/30 bg-danger/5" : s.done ? "border-forest/30 bg-forest/5" : "border-line bg-white"
            }`}
          >
            <span
              className={`grid h-9 w-9 place-items-center rounded-xl ${
                s.danger ? "bg-danger text-white" : s.done ? "bg-forest text-mist" : "bg-beige text-muted-fg"
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <p className="mt-3 text-sm font-semibold">{s.title}</p>
            <p className="text-xs text-muted-fg">{s.body}</p>
          </motion.li>
        );
      })}
    </ol>
  );
}

/**
 * Pays for an approved stay. The order is opened with the booking id so the
 * SERVER decides the amount from the booking row — a tampered client can't
 * pay less than the quote.
 */
function PayNow({ booking: b }: { booking: BookingDetail }) {
  // Warm Razorpay up while the guest is still choosing.
  useEffect(() => {
    preloadCheckout().catch(() => undefined);
  }, []);

  const qc = useQueryClient();
  const { email, session } = useAuth();
  const profile = useProfile(!!session);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "info"; text: string } | null>(null);

  async function pay() {
    setMsg(null);
    setBusy(true);
    try {
      const order = await createPaymentOrder({ bookingId: b.id });
      const result = await openCheckout(order, {
        description: `${b.title} · ${b.confirmationCode}`,
        name: profile.data?.displayName,
        email: email ?? undefined,
        phone: profile.data?.phone ?? undefined,
      });
      await verifyStayPayment(b.id, result);
      await qc.invalidateQueries({ queryKey: keys.booking(b.id) });
      await qc.invalidateQueries({ queryKey: keys.bookings });
    } catch (e) {
      if (e instanceof PaymentDismissed) setMsg({ tone: "info", text: "Payment cancelled — nothing was charged." });
      else if (e instanceof ApiError && e.code === "PAYMENT_NOT_CONFIGURED")
        setMsg({ tone: "error", text: "Online payment isn't switched on for this server yet. Contact the host to settle." });
      else setMsg({ tone: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      className="overflow-hidden rounded-3xl bg-gradient-to-br from-gold to-gold/70 p-6 text-[#22190A] shadow-lift"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em]">Approved — complete your payment</p>
      <p className="mt-2 font-serif text-3xl">{inr(b.totalAmount)}</p>
      <p className="mt-1 text-sm opacity-80">{paymentWindow(b.paymentDueAt)}</p>
      {msg && (
        <p className={`mt-3 rounded-xl px-3 py-2 text-sm ${msg.tone === "error" ? "bg-danger/15 text-danger" : "bg-white/50"}`}>
          {msg.text}
        </p>
      )}
      <button type="button" onClick={pay} disabled={busy} className="btn mt-5 w-full bg-forest !py-3.5 text-mist hover:bg-forest/90">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
        Pay {inr(b.totalAmount)}
      </button>
    </motion.div>
  );
}

function ContactHost({ booking: b }: { booking: BookingDetail }) {
  return (
    <div className="surface p-5">
      <p className="text-[11px] uppercase tracking-wide text-muted-fg">Your host</p>
      <p className="mt-1 font-serif text-lg">{b.hostName ?? b.title}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {b.canMessageHost && (
          <Link to={`/messages/${b.id}`} className="btn-ghost !px-3">
            <MessageSquare className="h-4 w-4" />
            Message
          </Link>
        )}
        {b.canCallHost && b.hostPhone ? (
          <a href={`tel:${b.hostPhone.replace(/[^0-9+]/g, "")}`} className="btn-ghost !px-3">
            <Phone className="h-4 w-4" />
            Call
          </a>
        ) : (
          <span className="btn-ghost cursor-not-allowed !px-3 opacity-50" title="Unlocks once the host approves">
            <PhoneOff className="h-4 w-4" />
            Call
          </span>
        )}
      </div>
      {!b.canCallHost && (
        <p className="mt-3 text-xs text-muted-fg">
          {b.approvalStatus === "rejected" ? "This booking is no longer active." : "The phone number unlocks once the host approves. You can message now."}
        </p>
      )}
    </div>
  );
}

function CancelButton({ booking: b }: { booking: BookingDetail }) {
  const cancel = useCancelBooking();
  const [confirming, setConfirming] = useState(false);

  if (!confirming)
    return (
      <button type="button" onClick={() => setConfirming(true)} className="btn w-full border border-danger/30 bg-white text-danger hover:bg-danger/5">
        {b.status === "pending" ? "Withdraw request" : "Cancel booking"}
      </button>
    );

  return (
    <div className="rounded-2xl border border-danger/30 bg-white p-4">
      <p className="text-sm font-semibold">
        {b.status === "pending" ? "Withdraw this request?" : "Cancel this booking?"}
      </p>
      <p className="mt-1 text-xs text-muted-fg">
        {b.status === "pending" ? "Nothing has been charged." : "Refunds follow the property's cancellation policy."}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setConfirming(false)} className="btn-ghost !px-3 !py-2">
          Keep it
        </button>
        <button
          type="button"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate({ id: b.id, reason: "Cancelled from web" })}
          className="btn bg-danger !px-3 !py-2 text-white hover:bg-danger/90"
        >
          {cancel.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Yes, cancel
        </button>
      </div>
    </div>
  );
}
