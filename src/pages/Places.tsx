import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import { PlaceCard } from "../components/cards/Cards";
import { EmptyState, ErrorState, SkeletonCard } from "../components/ui/Primitives";
import { PageBanner } from "../components/ui/Shared";
import { useDestinations } from "../hooks/queries";
import { photoUrl } from "../lib/photos";

/** Category slugs the API filters on (`?category=`), plus "all". */
const TABS = [
  { slug: undefined, label: "All places" },
  { slug: "viewpoint", label: "Viewpoints" },
  { slug: "trek", label: "Treks" },
  { slug: "meadow", label: "Meadows" },
  { slug: "forest", label: "Forests" },
  { slug: "lake", label: "Lakes" },
  { slug: "wildlife", label: "Wildlife" },
] as const;

export default function Places() {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);
  // The filter runs server-side, so each tab is its own cached query.
  const { data, isLoading, error, refetch } = useDestinations(tab.slug);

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
          {TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setTab(t)}
              className={`chip ${tab.label === t.label ? "chip-active" : "hover:border-forest/40"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {error ? (
            <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : !data || data.length === 0 ? (
            <EmptyState title={`No ${tab.label.toLowerCase()} listed yet`} />
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {data.map((p) => (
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
