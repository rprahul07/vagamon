import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { photoUrl } from "../lib/photos";

type Mode = "signin" | "signup";

export default function SignIn() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Return the traveller to what they were doing — usually a booking panel.
  const from = (location.state as { from?: string } | null)?.from ?? "/trips";

  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "signin") {
        await signIn(email.trim(), password);
        navigate(from, { replace: true });
      } else {
        await signUp(email.trim(), password, name.trim() || "Traveller");
        // With email confirmation on, sign-up returns no session: say so
        // plainly instead of looking like the button did nothing.
        setNotice("Account created. Check your email to confirm it, then sign in.");
        setMode("signin");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <motion.img
          src={photoUrl("hero-mist")}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/40" />
        <div className="absolute bottom-14 left-12 right-12 text-white">
          <p className="font-serif text-4xl leading-tight">Travel at Vagamon&rsquo;s pace.</p>
          <p className="mt-3 max-w-sm text-white/75">One account for the app and the web — your trips follow you.</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 pb-16 pt-32">
        <div className="w-full max-w-md">
          <p className="eyebrow">{mode === "signin" ? "Welcome back" : "Join VagamonHub"}</p>
          <h1 className="mt-2 font-serif text-4xl">
            {mode === "signin" ? "Sign in to continue your Vagamon story." : "Create your account"}
          </h1>

          <div className="mt-8 grid grid-cols-2 rounded-full bg-beige/70 p-1">
            {(["signin", "signup"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className="relative rounded-full py-2.5 text-sm font-semibold"
              >
                {mode === m && (
                  <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-white shadow-soft" />
                )}
                <span className={`relative ${mode === m ? "text-forest" : "text-muted-fg"}`}>
                  {m === "signin" ? "Sign in" : "Create account"}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block">
                    <span className="text-sm font-medium">Your name</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} className="field mt-1.5" placeholder="Ananya Iyer" />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>
            <label className="block">
              <span className="text-sm font-medium">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field mt-1.5"
                placeholder="you@example.com"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Password</span>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field mt-1.5"
                placeholder="At least 6 characters"
              />
            </label>

            {error && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
            {notice && <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{notice}</p>}

            <button type="submit" disabled={busy} className="btn-primary w-full !py-3.5">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-fg">
            Just looking?{" "}
            <Link to="/stays" className="font-semibold text-forest underline-offset-4 hover:underline">
              Browse stays without an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
