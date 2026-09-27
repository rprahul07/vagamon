import { motion } from "framer-motion";
import { Heart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { EmptyState, ErrorState, Rating, SkeletonCard } from "../components/ui/Primitives";
import { FavoriteButton } from "../components/ui/Shared";
import { useFavorites } from "../hooks/queries";
import { inr } from "../lib/format";
import { imageFor } from "../lib/photos";

const ROUTE = { hotel: "/stays", activity: "/experiences", destination: "/places" } as const;
const PHOTO_KIND = { hotel: "stay", activity: "activity", destination: "place" } as const;

export default function Favourites() {
  const { data, isLoading, error, refetch } = useFavorites();

  return (
    <div className="container-page pb-10 pt-32">
      <p className="eyebrow">Saved</p>
      <h1 className="mt-1 font-serif text-4xl sm:text-5xl">Your wishlist</h1>

      <div className="mt-10">
        {error ? (
          <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-8 w-8" />}
            title="Nothing saved yet"
            hint="Tap the heart on any stay, experience or place to keep it here."
            action={<Link to="/stays" className="btn-primary mt-2">Find something to save</Link>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((f, i) => (
              <motion.div key={f.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`${ROUTE[f.kind]}/${f.entity.id}`} className="surface group block overflow-hidden shadow-soft hover:shadow-lift">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={imageFor(PHOTO_KIND[f.kind], { id: f.entity.id, coverImageUrl: f.entity.imageUrl })}
                      alt={f.entity.name}
                      className="zoom-img"
                    />
                    <div className="absolute right-3 top-3">
                      <FavoriteButton kind={f.kind} entityId={f.entity.id} />
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] uppercase tracking-wide text-muted-fg">{f.kind === "hotel" ? "Stay" : f.kind}</p>
                    <h3 className="font-serif text-lg">{f.entity.name}</h3>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      {f.entity.location ? (
                        <span className="inline-flex items-center gap-1 text-muted-fg">
                          <MapPin className="h-3.5 w-3.5" />
                          {f.entity.location}
                        </span>
                      ) : <span />}
                      {f.entity.price ? <span className="font-semibold">{inr(f.entity.price)}</span> : <Rating value={f.entity.rating} />}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
