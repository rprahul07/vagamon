import { Footprints, Mountain } from "lucide-react";

import { PlaceCard, TrekCard } from "../components/cards/Cards";
import { EmptyState, SkeletonCard } from "../components/ui/Primitives";
import { Reveal, RevealGroup, RevealItem } from "../components/ui/Reveal";
import { PageBanner } from "../components/ui/Shared";
import { useActivities, useDestinations } from "../hooks/queries";
import { photoUrl } from "../lib/photos";

/**
 * Trekking brings together two different things a trekker wants: guided treks
 * (bookable, priced per person, with a meeting point) and trek trails you can
 * walk on your own.
 */
export default function Trekking() {
  const guided = useActivities("trekking");
  const trails = useDestinations("trek");

  return (
    <>
      <PageBanner
        image={photoUrl("act-sunrise-trek-kolahalamedu")}
        eyebrow="Trekking"
        title="Walk above the clouds"
        hint="Guided sunrise treks with a meeting point and a price, or self-guided trails to wander on your own."
      />

      <section className="container-page pt-12">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-mist">
              <Footprints className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-2xl">Guided treks</h2>
              <p className="text-sm text-muted-fg">Led by local guides · price per person</p>
            </div>
          </div>
        </Reveal>
        <RevealGroup className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {guided.isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <RevealItem key={i}>
                <SkeletonCard />
              </RevealItem>
            ))}
          {guided.data?.map((t) => (
            <RevealItem key={t.id} className="h-full">
              <TrekCard trek={t} />
            </RevealItem>
          ))}
        </RevealGroup>
        {guided.data?.length === 0 && <EmptyState title="No guided treks right now" />}
      </section>

      <section className="container-page pt-16">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-beige text-forest">
              <Mountain className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-2xl">Trek trails</h2>
              <p className="text-sm text-muted-fg">Self-guided routes to walk at your own pace</p>
            </div>
          </div>
        </Reveal>
        <RevealGroup className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trails.data?.map((p) => (
            <RevealItem key={p.id} className="h-full">
              <PlaceCard place={p} />
            </RevealItem>
          ))}
        </RevealGroup>
        {trails.data?.length === 0 && <EmptyState title="No trails listed yet" />}
      </section>
    </>
  );
}
