import { Loader2, Star } from "lucide-react";
import type { ReactNode } from "react";

/** Section heading used across the landing page and listings. */
export function SectionHead({
  eyebrow,
  title,
  hint,
  action,
}: {
  eyebrow: string;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-1 font-serif text-3xl leading-tight text-ink sm:text-4xl">{title}</h2>
        {hint && <p className="mt-2 max-w-xl text-sm text-muted-fg">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

/** Nothing at all until someone has rated it: "0.0" would read as a bad score. */
export function Rating({ value, count }: { value: number; count?: number }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="h-3.5 w-3.5 fill-gold text-gold" />
      <span className="font-medium">{value.toFixed(1)}</span>
      {count !== undefined && count > 0 && <span className="text-muted-fg">({count})</span>}
    </span>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "forest" | "success" | "warning" | "danger";
}) {
  const tones = {
    neutral: "bg-white/80 text-forest border-line",
    // Solid, not tinted: these badges often sit on photos, where a
    // translucent gold washed out to nothing.
    gold: "bg-gold text-[#22190A] border-gold shadow-sm",
    forest: "bg-forest text-mist border-forest",
    success: "bg-success/15 text-success border-success/30",
    warning: "bg-warning/20 text-[#6E5410] border-warning/40",
    danger: "bg-danger/10 text-danger border-danger/30",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-muted-fg">
      <Loader2 className="h-5 w-5 animate-spin" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

/** Placeholder card used while a listing loads. */
export function SkeletonCard({ tall = false }: { tall?: boolean }) {
  return (
    <div className="surface overflow-hidden">
      <div className={`shimmer ${tall ? "h-60" : "h-44"} w-full`} />
      <div className="space-y-3 p-5">
        <div className="shimmer h-4 w-2/3 rounded-full" />
        <div className="shimmer h-3 w-1/3 rounded-full" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-16 text-center">
      {icon && <div className="text-tea">{icon}</div>}
      <h3 className="font-serif text-xl text-ink">{title}</h3>
      {hint && <p className="max-w-sm text-sm text-muted-fg">{hint}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="surface flex flex-col items-center gap-4 px-6 py-14 text-center">
      <h3 className="font-serif text-xl">Something went wrong</h3>
      <p className="max-w-md text-sm text-muted-fg">{message}</p>
      {onRetry && (
        <button className="btn-ghost" onClick={onRetry} type="button">
          Try again
        </button>
      )}
    </div>
  );
}
