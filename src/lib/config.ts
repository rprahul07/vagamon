/**
 * Environment for the web client.
 *
 * Defaults point at the deployed EC2 API and the same Supabase project the
 * Flutter app uses, so `npm run dev` talks to real data with no .env file.
 * Override per-environment with VITE_* variables in `.env.local`.
 *
 * The Supabase anon key is public by design — it only grants what row-level
 * security allows, and every write goes through the API with the user's JWT.
 */
export const config = {
  apiBaseUrl:
    import.meta.env.VITE_API_BASE_URL ??
    "http://ec2-13-126-46-146.ap-south-1.compute.amazonaws.com/api/v1",
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "https://yaygfwualerkcgjwdkhb.supabase.co",
  supabaseAnonKey:
    import.meta.env.VITE_SUPABASE_ANON_KEY ??
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlheWdmd3VhbGVya2Nnandka2hiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzOTQ5MDgsImV4cCI6MjA5OTk3MDkwOH0.0J-8HWLvkUuAIVmPzZAZKQy-s99jaeqwZzdTjjh7ErE",
} as const;
