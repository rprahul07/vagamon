import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { usePageTitle } from "../hooks/usePageTitle";
import { photoUrl } from "../lib/photos";

type Mode = "signin" | "signup";

export default function SignIn() {
  usePageTitle("Sign in");
  const { signIn, signUp, sendPasswordReset } = useAuth();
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

  async function run(action: () => Promise<void>) {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    void run(async () => {
      if (mode === "signin") {
        await signIn(email.trim(), password);
      } else if (!(await signUp(email.trim(), password, name.trim()))) {
        setNotice("Account created. Open the link we've emailed you to confirm it, then sign in.");
        setMode("signin");
        return;
      }
      navigate(from, { replace: true });
    });
  }

  function forgotPassword() {
    if (!email.trim()) {
      setError("Type your email address first, then select this again.");
      return;
    }
    void run(async () => {
      await sendPasswordReset(email.trim());
      setNotice("If there's an account with that email, we've sent it a link to choose a new password.");
    });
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
          <p className="mt-3 max-w-sm text-white/75">One account for the app and the web, so your trips follow you.</p>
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
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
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
                    <input
                      required
                      autoComplete="name"
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="field mt-1.5"
                      placeholder="As on your ID"
                    />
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

            {mode === "signin" && (
              <button
                type="button"
                onClick={forgotPassword}
                disabled={busy}
                className="text-sm font-semibold text-forest underline-offset-4 hover:underline"
              >
                Forgot your password?
              </button>
            )}

            {error && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
            {notice && <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{notice}</p>}

            <button type="submit" disabled={busy} className="btn-primary w-full !py-3.5">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
            {mode === "signup" && (
              <p className="text-center text-xs text-muted-fg">
                By creating an account you agree to our{" "}
                <Link to="/terms" className="underline underline-offset-2">
                  terms
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="underline underline-offset-2">
                  privacy policy
                </Link>
                .
              </p>
            )}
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
