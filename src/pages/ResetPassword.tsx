import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Spinner } from "../components/ui/Primitives";
import { useAuth } from "../hooks/useAuth";
import { usePageTitle } from "../hooks/usePageTitle";

/** Where the link in the password-reset email lands. The link signs them in. */
export default function ResetPassword() {
  usePageTitle("Choose a new password");
  const { session, loading, changePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await changePassword(password);
      navigate("/trips", { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (loading) return <div className="pt-40"><Spinner /></div>;

  return (
    <div className="container-page max-w-md pb-10 pt-32">
      <h1 className="font-serif text-4xl">Choose a new password</h1>
      {session ? (
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block">
            <span className="text-sm font-medium">New password</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field mt-1.5"
              placeholder="At least 6 characters"
            />
          </label>
          {error && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full !py-3.5">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Save password
          </button>
        </form>
      ) : (
        <>
          <p className="mt-4 text-muted-fg">
            This link has expired or was already used. Ask for a new one from the sign-in page.
          </p>
          <Link to="/signin" className="btn-primary mt-6">
            Go to sign in
          </Link>
        </>
      )}
    </div>
  );
}
