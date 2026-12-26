import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";

import { PlaceCard } from "../components/cards/Cards";
import { NothingListed } from "../components/ui/NothingListed";
import { ErrorState, SkeletonCard } from "../components/ui/Primitives";
import { PageBanner } from "../components/ui/Shared";
import { useDestinations } from "../hooks/queries";
import { photoUrl } from "../lib/photos";

export default function Places() {
  const { data, isLoading, error, refetch } = useDestinations();
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => ["All", ...new Set((data ?? []).flatMap((p) => p.categories))], [data]);
  const results = (data ?? []).filter((p) => category === "All" || p.categories.includes(category));

  return (
    <>
      <PageBanner
        image={photoUrl("place-vagamon-meadows")}
        eyebrow="Places"
        title="Viewpoints, meadows and the quiet in between"
        hint="Every place lists its distance from town, the best time to go, and what entry costs."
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
            <NothingListed title="No places listed right now" />
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {results.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="h-full"
                  >
                    <PlaceCard place={p} />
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
