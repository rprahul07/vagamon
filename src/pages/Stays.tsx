import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, Waves, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { StayCard } from "../components/cards/Cards";
import { EmptyState, ErrorState, SkeletonCard } from "../components/ui/Primitives";
import { PageBanner } from "../components/ui/Shared";
import { useHotels } from "../hooks/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { photoUrl } from "../lib/photos";

type Sort = "recommended" | "price-asc" | "price-desc" | "rating";

const SORTS: { id: Sort; label: string }[] = [
  { id: "recommended", label: "Recommended" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];

const PRICE_CAPS = [
  { id: 0, label: "Any price" },
  { id: 3000, label: "Up to ₹3,000" },
  { id: 5000, label: "Up to ₹5,000" },
  { id: 8000, label: "Up to ₹8,000" },
];

/**
 * All stays, filtered client-side.
 *
 * The catalogue is small (tens of properties), so one request and instant
 * filtering beats a round trip per keystroke. The dates/guests from the hero
 * search ride along in the URL and are handed to the stay page.
 */
export default function Stays() {
  usePageTitle("Stays in Vagamon");
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState<string>("All");
  const [priceCap, setPriceCap] = useState(0);
  const [poolOnly, setPoolOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("recommended");

  const { data, isLoading, error, refetch } = useHotels();

  const categories = useMemo(
    () => ["All", ...Array.from(new Set((data ?? []).map((h) => h.category).filter(Boolean) as string[]))],
    [data],
  );

  // There's nothing to rank by until guests have rated something.
  const sorts = SORTS.filter((s) => s.id !== "rating" || data?.some((h) => h.rating > 0));

  const results = useMemo(() => {
    // Every stay is in Vagamon, so the town's name narrows nothing down.
    const words = query.toLowerCase().split(/[\s,]+/).filter((w) => w && w !== "vagamon");
    const list = (data ?? []).filter((h) => {
      const text = `${h.name} ${h.location} ${h.category ?? ""}`.toLowerCase();
      if (!words.every((w) => text.includes(w))) return false;
      if (category !== "All" && h.category !== category) return false;
      if (priceCap && h.startingPrice > priceCap) return false;
      if (poolOnly && h.poolType === "none") return false;
      return true;
    });
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.startingPrice - b.startingPrice);
    if (sort === "price-desc") sorted.sort((a, b) => b.startingPrice - a.startingPrice);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [data, query, category, priceCap, poolOnly, sort]);

  const activeFilters = (category !== "All" ? 1 : 0) + (priceCap ? 1 : 0) + (poolOnly ? 1 : 0);

  function search(value: string) {
    setQuery(value);
    const next = new URLSearchParams(params);
    if (value) next.set("q", value);
    else next.delete("q");
    setParams(next, { replace: true });
  }

  // Dates chosen on the landing page, forwarded to each stay.
  const tripQuery = ["checkIn", "checkOut", "guests"]
    .map((k) => (params.get(k) ? `${k}=${params.get(k)}` : null))
    .filter(Boolean)
    .join("&");

  return (
    <>
      <PageBanner
        image={photoUrl("hero-mist")}
        eyebrow="Stays"
        title="Somewhere quiet to wake up"
        hint="Resorts, villas and homestays in and around Vagamon. You pay only once the property confirms your room."
      >
        <div className="glass flex max-w-2xl items-center gap-3 rounded-2xl px-4 py-2 shadow-glow">
          <Search className="h-4 w-4 text-tea" />
          <input
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Search by name or area: Kurisumala, Chottupara…"
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted-fg"
          />
          {query && (
            <button type="button" aria-label="Clear" onClick={() => search("")}>
              <X className="h-4 w-4 text-muted-fg" />
            </button>
          )}
        </div>
      </PageBanner>

      <div className="container-page pt-10">
        {/* ------------------------------------------------------ filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-fg">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
          </span>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`chip ${category === c ? "chip-active" : "hover:border-forest/40"}`}
            >
              {c}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-line" />
          <button
            type="button"
            onClick={() => setPoolOnly((v) => !v)}
            className={`chip ${poolOnly ? "chip-active" : "hover:border-forest/40"}`}
          >
            <Waves className="h-3.5 w-3.5" />
            Has a pool
          </button>
          <select
            value={priceCap}
            onChange={(e) => setPriceCap(Number(e.target.value))}
            className="chip cursor-pointer pr-2 outline-none"
          >
            {PRICE_CAPS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <div className="ml-auto flex items-center gap-2">
            <label className="text-xs text-muted-fg" htmlFor="sort">
              Sort
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="chip cursor-pointer outline-none"
            >
              {sorts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-6 text-sm text-muted-fg">
          {isLoading ? "Finding stays…" : `${results.length} ${results.length === 1 ? "stay" : "stays"}`}
          {activeFilters > 0 && (
            <button
              type="button"
              className="ml-3 font-medium text-forest underline-offset-4 hover:underline"
              onClick={() => {
                setCategory("All");
                setPriceCap(0);
                setPoolOnly(false);
              }}
            >
              Clear {activeFilters} {activeFilters === 1 ? "filter" : "filters"}
            </button>
          )}
        </p>

        {/* ------------------------------------------------------ results */}
        <div className="mt-6">
          {error && !data ? (
            <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} tall />
              ))}
            </div>
          ) : results.length === 0 ? (
            <EmptyState
              title="No stays match that"
              hint="Try a different area, or loosen the price and pool filters."
            />
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {results.map((s) => (
                  <motion.div
                    key={s.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full"
                  >
                    <StayCard stay={s} query={tripQuery} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}
