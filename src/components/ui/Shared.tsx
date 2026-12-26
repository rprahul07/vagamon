import { motion } from "framer-motion";
import { ArrowLeft, Heart, Navigation, PauseCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { useFavorites, useSiteSettings, useToggleFavorite } from "../../hooks/queries";
import { useAuth } from "../../hooks/useAuth";
import { directionsUrl, placeQuery } from "../../lib/maps";

/**
 * Photo banner that opens every listing page.
 *
 * The header floats transparent over it, so the banner must be tall enough
 * and dark enough at the top for the white nav to stay readable.
 */
export function PageBanner({
  image,
  eyebrow,
  title,
  hint,
  children,
}: {
  image: string;
  eyebrow: string;
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <motion.img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/65 via-ink/45 to-ink/70" />
      <div className="container-page relative pb-14 pt-36 sm:pb-16 sm:pt-40">
        <motion.p
          className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          className="mt-3 max-w-3xl font-serif text-[clamp(2.2rem,5vw,3.6rem)] leading-tight text-white text-balance"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {title}
        </motion.h1>
        {hint && (
          <motion.p
            className="mt-3 max-w-xl text-sm text-white/80 sm:text-base"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.6 }}
          >
            {hint}
          </motion.p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

/**
 * Save / unsave. Signed-out visitors are sent to sign in rather than shown a
 * button that silently fails with a 401.
 */
export function FavoriteButton({
  kind,
  entityId,
  className = "",
}: {
  kind: "hotel" | "activity" | "destination";
  entityId: string;
  className?: string;
}) {
  const { session } = useAuth();
  const navigate = useNavigate();
  const favorites = useFavorites(!!session);
  const toggle = useToggleFavorite();

  const existing = favorites.data?.find((f) => f.entity.id === entityId);
  const saved = !!existing;

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      aria-label={saved ? "Remove from saved" : "Save"}
      aria-pressed={saved}
      disabled={toggle.isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!session) {
          navigate("/signin");
          return;
        }
        toggle.mutate({ kind, entityId, favoriteId: existing?.id });
      }}
      className={`grid h-10 w-10 place-items-center rounded-full bg-white/85 backdrop-blur transition-colors hover:bg-white ${className}`}
    >
      <Heart className={`h-[18px] w-[18px] transition-colors ${saved ? "fill-danger text-danger" : "text-ink"}`} />
    </motion.button>
  );
}

/** Opens Google Maps directions to a named place (coordinates if known). */
export function NavigateLink({
  name,
  area,
  latitude,
  longitude,
  className = "btn-ghost",
}: {
  name: string;
  area?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  className?: string;
}) {
  const href = directionsUrl(placeQuery({ name, area, latitude, longitude }));

  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      <Navigation className="h-4 w-4" />
      Get directions
    </a>
  );
}

/** Back link for detail pages: history when there is some, else a sensible parent. */
export function BackLink({ fallback, label }: { fallback: string; label: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(fallback))}
      className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-sm font-medium text-ink backdrop-blur transition-colors hover:bg-white"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </button>
  );
}

/** Shown wherever a guest books or pays while Razorpay is on test keys. */
export function TestModeNote() {
  if (!useSiteSettings().data?.payments?.testMode) return null;
  return (
    <p className="rounded-2xl border border-warning/40 bg-warning/15 px-4 py-3 text-sm text-[#6E5410]">
      This site is in test mode. No money is taken, and bookings aren&apos;t real yet.
    </p>
  );
}

/** Shown on booking panels while an admin has paused new bookings. */
export function PausedNotice({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-warning/40 bg-warning/15 px-4 py-3 text-sm text-[#6E5410]">
      <PauseCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
