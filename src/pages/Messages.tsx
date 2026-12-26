import { motion } from "framer-motion";
import { BedDouble, MessagesSquare, User } from "lucide-react";
import { Link } from "react-router-dom";

import { EmptyState, ErrorState, Spinner } from "../components/ui/Primitives";
import { useThreads } from "../hooks/queries";
import { relativeTime } from "../lib/format";

/**
 * Every booking conversation. Each row names BOTH sides — the stay and the
 * guest — because a host with several bookings at one property would
 * otherwise see a column of identical rows.
 */
export default function Messages() {
  const { data, isLoading, error, refetch } = useThreads();

  return (
    <div className="container-page max-w-3xl pb-10 pt-32">
      <p className="eyebrow">Inbox</p>
      <h1 className="mt-1 font-serif text-4xl">Messages</h1>
      <p className="mt-2 text-sm text-muted-fg">Your booking conversations with hosts.</p>

      <div className="mt-8">
        {error && !data ? (
          <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
        ) : isLoading ? (
          <Spinner label="Loading conversations…" />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={<MessagesSquare className="h-8 w-8" />}
            title="No conversations yet."
            hint="Messages about a booking appear here once you've made one."
          />
        ) : (
          <ul className="space-y-3">
            {data.map((t, i) => (
              <motion.li key={t.bookingId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Link
                  to={`/messages/${t.bookingId}`}
                  className={`flex items-start gap-4 rounded-3xl border p-4 transition-all hover:shadow-soft ${
                    t.unreadCount > 0 ? "border-tea/40 bg-forest/[0.04]" : "border-line bg-white"
                  }`}
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest font-serif text-lg text-mist">
                    {t.title.charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate font-semibold">{t.title}</p>
                      <span className="shrink-0 text-[11px] text-muted-fg">{relativeTime(t.lastMessageAt)}</span>
                    </div>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-forest">
                      {t.role === "host" ? <BedDouble className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                      {t.role === "host" ? t.stayName : t.guestName}
                    </p>
                    <p className="text-[11px] text-muted-fg">
                      {[t.roomLabel, t.datesLabel, t.confirmationCode].filter(Boolean).join(" · ")}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <p className={`truncate text-sm ${t.lastMessage ? "text-ink/80" : "text-muted-fg"}`}>
                        {t.lastMessage ?? "No messages yet — start the conversation"}
                      </p>
                      {t.unreadCount > 0 && (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-forest px-1.5 text-[10px] font-bold text-mist">
                          {t.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
