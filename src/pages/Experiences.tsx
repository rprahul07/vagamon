import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";

import { ActivityCard } from "../components/cards/Cards";
import { NothingListed } from "../components/ui/NothingListed";
import { ErrorState, SkeletonCard } from "../components/ui/Primitives";
import { PageBanner } from "../components/ui/Shared";
import { useActivities } from "../hooks/queries";
import { photoUrl } from "../lib/photos";

export default function Experiences() {
  const { data, isLoading, error, refetch } = useActivities();
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set((data ?? []).map((a) => a.category).filter(Boolean) as string[]))],
    [data],
  );
  const results = useMemo(
    () => (data ?? []).filter((a) => category === "All" || a.category === category),
    [data, category],
  );

  return (
    <>
      <PageBanner
        image={photoUrl("act-paraglide-over-the-meadows")}
        eyebrow="Experiences"
        title="Do something you'll talk about for years"
        hint="Every experience lists its price, how long it takes and where you meet."
      />

      <div className="container-page pt-10">
        <div className="flex flex-wrap gap-2">
          {categories.length > 1 && categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`chip ${category === c ? "chip-active" : "hover:border-forest/40"}`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {error && !data ? (
            <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <NothingListed title="No experiences listed right now" />
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {results.map((a) => (
                  <motion.div
                    key={a.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="h-full"
                  >
                    <ActivityCard activity={a} />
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
