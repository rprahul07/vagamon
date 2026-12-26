import type { AuthError, Session } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "../lib/supabase";

interface AuthValue {
  session: Session | null;
  /** False once the initial session lookup has settled. */
  loading: boolean;
  /** True after opening a password-reset link, until the password is changed. */
  recovering: boolean;
  email: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  /** Resolves to false when the address still has to be confirmed by email. */
  signUp: (email: string, password: string, displayName: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  changePassword: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

/** Supabase's error codes, in words that say what to do next. */
const MESSAGES: Record<string, string> = {
  invalid_credentials: "That email and password don't match an account.",
  email_not_confirmed: "Confirm your email first: open the link we sent you, then sign in.",
  user_already_exists: "There's already an account with this email. Sign in instead.",
  email_exists: "There's already an account with this email. Sign in instead.",
  email_address_invalid: "That email address doesn't look right.",
  email_address_not_authorized: "We can't send email to that address right now. Please contact us.",
  over_email_send_rate_limit: "We've sent too many emails just now. Try again in an hour.",
  over_request_rate_limit: "Too many tries. Wait a few minutes, then try again.",
  same_password: "That's your current password. Choose a different one.",
};

function check(error: AuthError | null) {
  if (error) throw new Error(MESSAGES[error.code ?? ""] ?? error.message);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    // Restore an existing session before the first paint decision, otherwise
    // protected pages flash their signed-out state on every refresh.
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      session,
      loading,
      recovering,
      email: session?.user.email ?? null,
      async signIn(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        check(error);
      },
      async signUp(email, password, displayName) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            // The API reads display_name from user metadata when it provisions
            // the profile row, so send it at sign-up rather than patching after.
            data: { display_name: displayName },
            emailRedirectTo: window.location.origin,
          },
        });
        check(error);
        // With email confirmation on, Supabase answers a known address as if it
        // were new, but with no identities.
        if (data.user?.identities?.length === 0 && !data.session) throw new Error(MESSAGES.user_already_exists);
        return !!data.session;
      },
      async signOut() {
        await supabase.auth.signOut();
      },
      async sendPasswordReset(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        check(error);
      },
      async changePassword(password) {
        const { error } = await supabase.auth.updateUser({ password });
        check(error);
        setRecovering(false);
      },
    }),
    [session, loading, recovering],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
