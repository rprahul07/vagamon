import { AnimatePresence, motion } from "framer-motion";
import { Info } from "lucide-react";
import { useMemo, useState } from "react";

import { TaxiCard } from "../components/cards/Cards";
import { NothingListed } from "../components/ui/NothingListed";
import { ErrorState, SkeletonCard } from "../components/ui/Primitives";
import { PageBanner } from "../components/ui/Shared";
import { useTaxis } from "../hooks/queries";
import { photoUrl } from "../lib/photos";
import type { TaxiService } from "../lib/types";

const TYPES: { type: TaxiService["vehicleType"] | null; label: string }[] = [
  { type: null, label: "All" },
  { type: "auto", label: "Auto" },
  { type: "sedan", label: "Sedan" },
  { type: "suv", label: "SUV" },
  { type: "jeep", label: "Jeep 4x4" },
  { type: "tempo_traveller", label: "Tempo Traveller" },
];

export default function Taxi() {
  const { data, isLoading, error, refetch } = useTaxis();
  const [type, setType] = useState<TaxiService["vehicleType"] | null>(null);
  const results = useMemo(() => (data ?? []).filter((t) => !type || t.vehicleType === type), [data, type]);

  return (
    <>
      <PageBanner
        image={photoUrl("taxi-road")}
        eyebrow="Getting around"
        title="Taxis, jeeps and airport runs"
        hint="Local stands with their rate cards. Hill taxis are booked by phone — call, confirm the fare, go."
      />

      <div className="container-page pt-10">
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setType(t.type)}
              className={`chip ${type === t.type ? "chip-active" : "hover:border-forest/40"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Set expectations: a directory with indicative fares, not a booking engine. */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-beige/70 px-4 py-3 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
          Fares are indicative. Distances are approximate; tolls and parking are extra. Confirm the price with the
          driver before you ride.
        </div>

        <div className="mt-8">
          {error && !data ? (
            <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <NothingListed title={type ? "No operators for that vehicle" : "No taxis listed right now"} />
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {results.map((t) => (
                  <motion.div
                    key={t.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="h-full"
                  >
                    <TaxiCard taxi={t} />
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
