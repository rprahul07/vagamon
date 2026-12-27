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
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { Badge, ErrorState, Spinner } from "../components/ui/Primitives";
import { BackLink, NavigateLink, TestModeNote } from "../components/ui/Shared";
import { type PaymentOrder, useBooking, useCancelBooking, useHotel } from "../hooks/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { PaymentUnconfirmed, usePay, usePaymentOutcome } from "../hooks/usePay";
import { bookingStatusLabel, clockFromTime, inr, longDate, paymentWindow } from "../lib/format";
import { imageFor } from "../lib/photos";
import { PaymentDismissed } from "../lib/razorpay";
import type { BookingDetail } from "../lib/types";

export default function TripDetail() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const { data, isLoading, error, refetch } = useBooking(id);

  if (isLoading) return <div className="pt-40"><Spinner label="Opening your trip…" /></div>;
  if (!data)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "Trip not found."} onRetry={() => refetch()} />
      </div>
    );

  return <TripView booking={data} justRequested={params.get("requested") === "1"} />;
}

function TripView({ booking: b, justRequested }: { booking: BookingDetail; justRequested: boolean }) {
  usePageTitle(b.title);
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
                Nothing&apos;s been charged. Their answer will show here and in your notifications.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_380px] lg:grid-rows-[auto_1fr]">
        <div className="relative h-72 min-w-0 overflow-hidden rounded-3xl">
          <img
            src={imageFor({ id: b.id, coverImageUrl: b.imageUrl })}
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

        {/* On a phone this follows the photo, so paying is never far down the page. */}
        <aside className="space-y-4 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          {b.awaitingPayment && <PayNow booking={b} />}
          {isStay && <ContactHost booking={b} />}
        </aside>

        <div className="min-w-0 space-y-6">
          {isStay && (b.status !== "cancelled" || b.rejectionReason) && <Timeline booking={b} />}

          {b.hostNote && (
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="text-[11px] uppercase tracking-wide text-muted-fg">A note from your host</p>
              <p className="mt-1 text-sm">{b.hostNote}</p>
            </div>
          )}
          {b.rejectionReason && (
            <div className="rounded-2xl bg-danger/10 p-5 text-sm text-danger">
              <p className="font-semibold">The host couldn&apos;t take this booking.</p>
              <p className="mt-1">{b.rejectionReason} You were not charged.</p>
            </div>
          )}
          {b.status === "cancelled" && !b.rejectionReason && (
            <div className="rounded-2xl bg-danger/10 p-5 text-sm text-danger">
              <p className="font-semibold">This booking was cancelled{b.cancelledAt && ` on ${longDate(b.cancelledAt)}`}.</p>
              {b.cancellationReason && <p className="mt-1">{b.cancellationReason}</p>}
            </div>
          )}

          {isStay && b.hotelId && <AboutTheStay booking={b} hotelId={b.hotelId} />}

          <div className="surface p-6">
            <h2 className="font-serif text-xl">Price breakdown</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {groupItems(b).map((i) => (
                <li key={i.label} className="flex justify-between gap-4">
                  <span className="text-muted-fg">{i.label}</span>
                  <span>{inr(i.amount)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-4">
                <span className="text-muted-fg">GST</span>
                <span>{inr(b.taxAmount)}</span>
              </li>
              <li className="flex items-center justify-between border-t border-line pt-3">
                <span className="font-semibold">Total</span>
                <span className="font-serif text-2xl">{inr(b.totalAmount)}</span>
              </li>
            </ul>
          </div>

          {cancellable && <CancelButton booking={b} />}
        </div>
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
      title: declined ? "Declined by host" : approved ? "Approved" : "Waiting on the host",
      body: declined ? "No charge was made" : approved ? "Your room is held" : "They check the room is free",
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
    <ol className="grid gap-3 sm:grid-cols-3">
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

/** What the guest needs to know before paying, and again on the day. */
function AboutTheStay({ booking: b, hotelId }: { booking: BookingDetail; hotelId: string }) {
  const { data: stay } = useHotel(hotelId);
  if (!stay) return null;
  return (
    <div className="surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl">Your stay</h2>
        <Link to={`/stays/${stay.id}`} className="text-sm font-semibold text-forest underline-offset-4 hover:underline">
          See the property
        </Link>
      </div>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[11px] uppercase tracking-wide text-muted-fg">Check in</dt>
          <dd className="font-semibold">
            {longDate(b.checkIn)}, from {clockFromTime(stay.checkInTime)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wide text-muted-fg">Check out</dt>
          <dd className="font-semibold">
            {longDate(b.checkOut)}, by {clockFromTime(stay.checkOutTime)}
          </dd>
        </div>
        {stay.cancellationPolicy && (
          <div className="sm:col-span-2">
            <dt className="text-[11px] uppercase tracking-wide text-muted-fg">Cancellation terms</dt>
            <dd className="mt-1 whitespace-pre-line leading-relaxed text-ink/80">{stay.cancellationPolicy}</dd>
          </div>
        )}
      </dl>
      {b.status !== "cancelled" && (
        <div className="mt-5">
          <NavigateLink name={stay.name} area={stay.location} latitude={stay.latitude} longitude={stay.longitude} />
        </div>
      )}
    </div>
  );
}

type Notice = { tone: "error" | "info"; text: string };

/** What a guest reads after closing the payment window. */
const AFTER_CLOSING: Record<"failed" | "refunded" | "open", Notice> = {
  failed: {
    tone: "error",
    text: "Your payment didn't go through, so this stay isn't confirmed. If your bank shows a debit, the money comes back by itself. You can try again.",
  },
  refunded: {
    tone: "error",
    text: "This stay was no longer available when your payment arrived, so we're sending the money back in full. Banks usually take 5 to 7 working days.",
  },
  open: { tone: "info", text: "You closed the payment window. If you did pay, this page updates by itself." },
};

/**
 * Pays for an approved stay. Only the booking's id is sent, so the server
 * decides the amount and a tampered client can't pay less than the quote.
 */
function PayNow({ booking: b }: { booking: BookingDetail }) {
  const startPayment = usePay();
  const [busy, setBusy] = useState(false);
  // Paid, and waiting for the server to find out. Paying again would be wrong.
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [closedOrder, setClosedOrder] = useState<PaymentOrder>();
  const outcome = usePaymentOutcome(closedOrder);
  const msg: Notice | undefined = error
    ? { tone: "error", text: error }
    : closedOrder
      ? AFTER_CLOSING[outcome === "failed" || outcome === "refunded" ? outcome : "open"]
      : undefined;

  async function pay() {
    setError(undefined);
    setClosedOrder(undefined);
    setBusy(true);
    try {
      await startPayment({ bookingId: b.id }, `${b.title} · ${b.confirmationCode}`);
    } catch (e) {
      if (e instanceof PaymentUnconfirmed) setConfirming(true);
      else if (e instanceof PaymentDismissed) setClosedOrder(e.order);
      else setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (confirming)
    return (
      <div role="status" className="flex items-start gap-3 rounded-3xl bg-forest p-6 text-mist shadow-lift">
        <Loader2 className="mt-1 h-5 w-5 shrink-0 animate-spin text-gold" />
        <div>
          <p className="font-serif text-xl">Confirming your payment</p>
          <p className="mt-1 text-sm text-mist/75">
            Your payment went through, but we couldn&apos;t confirm it just now. Please don&apos;t pay again: this page
            updates by itself within a few minutes.
          </p>
        </div>
      </div>
    );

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
        <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm ${msg.tone === "error" ? "bg-white/90 font-medium text-danger" : "bg-white/50"}`}>
          {msg.text}
        </p>
      )}
      <button type="button" onClick={pay} disabled={busy} className="btn mt-5 w-full bg-forest !py-3.5 text-mist hover:bg-forest/90">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
        Pay {inr(b.totalAmount)}
      </button>
      <div className="mt-3 empty:hidden">
        <TestModeNote />
      </div>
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
          {b.status === "cancelled"
            ? "This booking is no longer active."
            : b.status === "pending" && b.approvalStatus === "pending"
              ? `The phone number unlocks once the host approves.${b.canMessageHost ? " You can message now." : ""}`
              : "This property has no phone number listed here."}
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
      <button type="button" onClick={() => setConfirming(true)} className="btn w-full border border-danger/30 bg-white text-danger hover:bg-danger/5 sm:w-auto">
        {b.status === "pending" ? "Withdraw request" : "Cancel booking"}
      </button>
    );

  return (
    <div className="max-w-md rounded-2xl border border-danger/30 bg-white p-4">
      <p className="text-sm font-semibold">
        {b.status === "pending" ? "Withdraw this request?" : "Cancel this booking?"}
      </p>
      <p className="mt-1 text-xs text-muted-fg">
        {b.status === "pending"
          ? "Nothing has been charged."
          : b.type === "hotel"
            ? "Your refund follows the property's cancellation terms."
            : "Refunds follow our cancellation terms."}
      </p>
      {cancel.error && <p className="mt-2 text-xs text-danger">{cancel.error.message}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setConfirming(false)} className="btn-ghost !px-3 !py-2">
          Keep it
        </button>
        <button
          type="button"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate(b.id)}
          className="btn bg-danger !px-3 !py-2 text-white hover:bg-danger/90"
        >
          {cancel.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Yes, cancel
        </button>
      </div>
    </div>
  );
}
