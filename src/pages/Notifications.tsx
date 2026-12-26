import { motion } from "framer-motion";
import { Bell, CheckCircle2, CircleX, CreditCard, Hourglass, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { EmptyState, ErrorState, Spinner } from "../components/ui/Primitives";
import { useMarkAllRead, useNotifications } from "../hooks/queries";
import { relativeTime } from "../lib/format";

const ICONS: Record<string, React.ReactNode> = {
  booking_confirmed: <CheckCircle2 className="h-4 w-4" />,
  booking_approved: <CreditCard className="h-4 w-4" />,
  booking_requested: <Hourglass className="h-4 w-4" />,
  booking_rejected: <CircleX className="h-4 w-4" />,
  booking_cancelled: <CircleX className="h-4 w-4" />,
  message: <MessageCircle className="h-4 w-4" />,
};

/**
 * Notification routes are written for the mobile app (`/app/booking/:id`,
 * `/chat/:id`). This maps them onto the web's routes so a tap lands on the
 * right page instead of a 404.
 */
function webRoute(route: string | null): string | null {
  if (!route) return null;
  const booking = route.match(/^\/app\/booking\/([\w-]+)/);
  if (booking) return `/trips/${booking[1]}`;
  const chat = route.match(/^\/chat\/([\w-]+)/);
  if (chat) return `/messages/${chat[1]}`;
  if (route.startsWith("/app/bookings")) return "/trips";
  // Deep links an admin can attach to an announcement (see vagamon-admin).
  const entity = route.match(/^\/app\/(stay|activity|place)\/([\w-]+)/);
  if (entity) return `/${{ stay: "stays", activity: "experiences", place: "places" }[entity[1] as "stay"]}/${entity[2]}`;
  if (route.startsWith("/app/home")) return "/";
  if (route.startsWith("/app/explore")) return "/stays";
  if (route.startsWith("/app/saved")) return "/favourites";
  return null;
}

export default function Notifications() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useNotifications();
  const markAll = useMarkAllRead();
  const unread = data?.filter((n) => !n.isRead).length ?? 0;

  return (
    <div className="container-page max-w-3xl pb-10 pt-32">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Updates</p>
          <h1 className="mt-1 font-serif text-4xl">Notifications</h1>
          <p className="mt-1 text-sm text-muted-fg">{unread > 0 ? `${unread} unread` : "All caught up"}</p>
        </div>
        {unread > 0 && (
          <button type="button" onClick={() => markAll.mutate()} className="btn-ghost !py-2">
            Mark all read
          </button>
        )}
      </div>

      <div className="mt-8">
        {error && !data ? (
          <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
        ) : isLoading ? (
          <Spinner />
        ) : !data || data.length === 0 ? (
          <EmptyState icon={<Bell className="h-8 w-8" />} title="You're all caught up." />
        ) : (
          <ul className="space-y-3">
            {data.map((n, i) => {
              const to = webRoute(n.route);
              return (
                <motion.li key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                  <button
                    type="button"
                    onClick={() => to && navigate(to)}
                    className={`flex w-full items-start gap-4 rounded-3xl border p-4 text-left transition-all hover:shadow-soft ${
                      n.isRead ? "border-line bg-white" : "border-tea/40 bg-forest/[0.04]"
                    } ${to ? "cursor-pointer" : "cursor-default"}`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        n.type === "booking_approved" ? "bg-gold/25 text-earth" : "bg-beige text-forest"
                      }`}
                    >
                      {ICONS[n.type] ?? <Bell className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-semibold">{n.title}</p>
                        {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-gold" />}
                      </div>
                      <p className="mt-0.5 text-sm text-muted-fg">{n.body}</p>
                      <p className="mt-1 text-[11px] text-muted-fg">{relativeTime(n.createdAt)}</p>
                    </div>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
