import { createClient } from "@supabase/supabase-js";

import { config } from "./config";

/**
 * The same Supabase project the mobile app authenticates against, so an
 * account created on either surface works on both.
 *
 * Supabase issues the JWT; the Express API verifies it and does all the
 * business logic. The browser never writes to Postgres directly.
 */
export const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
