import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { ErrorState, Spinner } from "../components/ui/Primitives";
import { useBookings, useFavorites, useProfile, useUpdateProfile } from "../hooks/queries";
import { photoUrl } from "../lib/photos";

export default function Profile() {
  const { data, isLoading, error, refetch } = useProfile();
  const bookings = useBookings();
  const favorites = useFavorites();
  const update = useUpdateProfile();

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [homeLocation, setHomeLocation] = useState("");
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    setDisplayName(data.displayName ?? "");
    setPhone(data.phone ?? "");
    setBio(data.bio ?? "");
    setHomeLocation(data.homeLocation ?? "");
  }, [data]);

  if (isLoading) return <div className="pt-40"><Spinner /></div>;
  if (error || !data)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "Could not load profile."} onRetry={() => refetch()} />
      </div>
    );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    setFormError(null);
    // Only send what changed — the API rejects an empty patch, and sending
    // an untouched empty phone would fail its format check.
    const patch: Record<string, string> = {};
    if (displayName.trim() && displayName.trim() !== data!.displayName) patch.displayName = displayName.trim();
    if (phone.trim() && phone.trim() !== (data!.phone ?? "")) patch.phone = phone.trim();
    if (bio.trim() !== (data!.bio ?? "")) patch.bio = bio.trim();
    if (homeLocation.trim() !== (data!.homeLocation ?? "")) patch.homeLocation = homeLocation.trim();
    if (Object.keys(patch).length === 0) {
      setSaved(true);
      return;
    }
    try {
      await update.mutateAsync(patch);
      setSaved(true);
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  const trips = bookings.data?.filter((b) => b.category !== "cancelled").length ?? 0;

  return (
    <div className="pb-10">
      <div className="relative h-72 overflow-hidden">
        <img src={photoUrl("hero-hills")} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-ink/20" />
      </div>

      <div className="container-page -mt-20 max-w-3xl">
        <div className="surface relative p-8 shadow-lift">
          <div className="flex flex-wrap items-center gap-5">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-forest font-serif text-3xl text-mist ring-4 ring-white">
              {(data.displayName || "?").charAt(0).toUpperCase()}
            </span>
            <div>
              <h1 className="font-serif text-3xl">{data.displayName}</h1>
              <p className="text-sm text-muted-fg">{data.email}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat value={trips} label="Trips" />
            <Stat value={favorites.data?.length ?? 0} label="Saved" />
            <Stat value={new Date(data.createdAt).getFullYear()} label="Member since" />
          </div>

          <form onSubmit={save} className="mt-8 grid gap-4 sm:grid-cols-2">
            <Field label="Display name">
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="field mt-1.5" />
            </Field>
            <Field label="Phone">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="field mt-1.5" />
            </Field>
            <Field label="Home town" className="sm:col-span-2">
              <input value={homeLocation} onChange={(e) => setHomeLocation(e.target.value)} className="field mt-1.5" />
            </Field>
            <Field label="About you" className="sm:col-span-2">
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={500} className="field mt-1.5 resize-none" />
            </Field>

            {formError && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger sm:col-span-2">{formError}</p>}

            <div className="flex items-center gap-3 sm:col-span-2">
              <button type="submit" disabled={update.isPending} className="btn-primary">
                {update.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save changes
              </button>
              {saved && <span className="text-sm text-success">Saved</span>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-2xl bg-beige/60 px-4 py-3 text-center">
      <p className="font-serif text-2xl">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-muted-fg">{label}</p>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
