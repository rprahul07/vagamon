import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Bell, Heart, LogOut, Menu, MessageSquare, X } from "lucide-react";
import { useState } from "react";
import { Link, matchPath, NavLink, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { AnnouncementBar } from "./AnnouncementBar";
import { useNotifications } from "../../hooks/queries";
import { useExploreLinks } from "../../hooks/useExploreLinks";

// Pages that open on a light surface rather than a dark photo. Over these the
// transparent header would put white text on a pale background, so it starts
// solid. Everything else (landing, listings, detail heroes, 404) opens on an
// image and keeps the see-through header until scrolled.
const LIGHT_ROUTES = [
  "/stays/:id",
  "/signin",
  "/trips",
  "/trips/:id",
  "/messages",
  "/messages/:bookingId",
  "/favourites",
  "/notifications",
  "/reset-password",
  "/about",
  "/contact",
  "/pricing",
  "/refunds",
  "/shipping",
  "/terms",
  "/privacy",
];

/**
 * Floating frosted header.
 *
 * Transparent over the hero and solid once scrolled, so the landing image is
 * never cut by a bar — the header earns its background only when it's sitting
 * on content.
 */
export function Header() {
  const [pastTop, setPastTop] = useState(false);
  const [open, setOpen] = useState(false);
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => setPastTop(y > 40));

  const onLightPage = LIGHT_ROUTES.some((path) => matchPath({ path, end: true }, pathname));
  // "scrolled" styling = the solid, dark-text header.
  const scrolled = pastTop || onLightPage || open;

  const { data: notifications } = useNotifications(!!session);
  const unread = notifications?.filter((n) => !n.isRead).length ?? 0;

  const links = [...useExploreLinks(), { to: "/contact", label: "Contact" }];
  // Phones have no room for the icons, so the menu carries the account too.
  const accountLinks = session
    ? [
        { to: "/trips", label: "My trips" },
        { to: "/messages", label: "Messages" },
        { to: "/notifications", label: unread > 0 ? `Notifications (${unread})` : "Notifications" },
        { to: "/favourites", label: "Saved" },
        { to: "/profile", label: "Profile" },
      ]
    : [{ to: "/signin", label: "Sign in" }];

  async function leave() {
    setOpen(false);
    await signOut();
    navigate("/");
  }

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <AnnouncementBar />
      <div
        className={`transition-all duration-500 ease-brand ${
          scrolled ? "border-b border-line/70 bg-mist/85 backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className="container-page flex h-[72px] items-center gap-6">
          <Link to="/" className="group flex items-center gap-2.5">
            <span
              className={`grid h-9 w-9 place-items-center rounded-xl transition-colors ${
                scrolled ? "bg-forest text-mist" : "bg-white/90 text-forest"
              }`}
            >
              <LeafMark />
            </span>
            <span
              className={`font-serif text-lg tracking-tight transition-colors ${
                scrolled ? "text-ink" : "text-white drop-shadow"
              }`}
            >
              VagamonHub
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    scrolled ? "text-ink/80 hover:text-forest" : "text-white/90 hover:text-white"
                  } ${isActive ? (scrolled ? "text-forest" : "text-white") : ""}`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full ${
                          scrolled ? "bg-forest" : "bg-white"
                        }`}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {session ? (
              <>
                <IconLink to="/favourites" label="Saved" scrolled={scrolled}>
                  <Heart className="h-4 w-4" />
                </IconLink>
                <IconLink to="/messages" label="Messages" scrolled={scrolled}>
                  <MessageSquare className="h-4 w-4" />
                </IconLink>
                <IconLink to="/notifications" label="Notifications" scrolled={scrolled} badge={unread}>
                  <Bell className="h-4 w-4" />
                </IconLink>
                <Link to="/trips" className={scrolled ? "btn-primary !px-5 !py-2.5" : "btn-ghost !px-5 !py-2.5"}>
                  My trips
                </Link>
                <button
                  type="button"
                  aria-label="Sign out"
                  onClick={leave}
                  className={`hidden h-10 w-10 place-items-center rounded-full transition-colors sm:grid ${
                    scrolled ? "text-ink/70 hover:bg-beige/60" : "text-white/90 hover:bg-white/15"
                  }`}
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  className={`hidden rounded-full px-4 py-2 text-sm font-medium transition-colors sm:block ${
                    scrolled ? "text-ink/80 hover:text-forest" : "text-white/90 hover:text-white"
                  }`}
                >
                  Sign in
                </Link>
                <Link to="/stays" className={scrolled ? "btn-primary !px-5 !py-2.5" : "btn-gold !px-5 !py-2.5"}>
                  Book a stay
                </Link>
              </>
            )}

            <button
              type="button"
              aria-label="Menu"
              onClick={() => setOpen((v) => !v)}
              className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${
                scrolled ? "text-ink" : "text-white"
              }`}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-line bg-mist lg:hidden"
          >
            <nav className="container-page flex flex-col py-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-beige/50"
                >
                  {l.label}
                </NavLink>
              ))}
              <span className="my-2 h-px bg-line" />
              {accountLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-forest hover:bg-beige/50"
                >
                  {l.label}
                </NavLink>
              ))}
              {session && (
                <button
                  type="button"
                  onClick={leave}
                  className="rounded-xl px-3 py-3 text-left text-sm font-medium text-muted-fg hover:bg-beige/50"
                >
                  Sign out
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

function IconLink({
  to,
  label,
  children,
  scrolled,
  badge = 0,
}: {
  to: string;
  label: string;
  children: React.ReactNode;
  scrolled: boolean;
  badge?: number;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      className={`relative hidden h-10 w-10 place-items-center rounded-full transition-colors sm:grid ${
        scrolled ? "text-ink/70 hover:bg-beige/60" : "text-white/90 hover:bg-white/15"
      }`}
    >
      {children}
      {badge > 0 && (
        <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-[#22190A]">
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </Link>
  );
}

/** The brand leaf, matching the app's mark. */
function LeafMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M12 21c5-2 8-6.2 8-11V5l-5 1c-5 1-8 4.5-8 9 0 2.2.7 4.2 2 6z" strokeLinejoin="round" />
      <path d="M12 21c0-5 2-9 6-12" strokeLinecap="round" />
    </svg>
  );
}
