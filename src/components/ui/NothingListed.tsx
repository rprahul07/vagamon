import { Link } from "react-router-dom";

import { EmptyState } from "./Primitives";

/** For a section of the catalog that has nothing in it yet. */
export function NothingListed({ title }: { title: string }) {
  return (
    <EmptyState
      title={title}
      hint="Our stays are open for booking."
      action={
        <Link to="/stays" className="btn-primary mt-2">
          Browse stays
        </Link>
      }
    />
  );
}
