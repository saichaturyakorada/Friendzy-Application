import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * One shared Supabase client for the whole app.
 *
 * The two values come from a local `.env.local` file (see `.env.example`).
 * Expo only exposes environment variables whose name starts with EXPO_PUBLIC_.
 * Restart Expo after changing that file so it picks up the new values.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** True only after both public values have been added to `.env.local`. */
export const isSupabaseConfigured = Boolean(url && anonKey);

/**
 * `supabase` is intentionally allowed to be null. That way the app still runs
 * while Phase 2 is being connected — only the features that need the backend
 * will refuse to work, with a clear message instead of a crash.
 */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: {
          // Remember the logged-in user across app restarts. In this SDK
          // version these options live under `auth`, not at the top level.
          storage: AsyncStorage,
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null;

/**
 * Use this in features that require a backend. It turns a missing setting into
 * a helpful error rather than a confusing "cannot read property of null".
 */
export function getSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Copy .env.example to .env.local, add the URL and anon key, then restart Expo.',
    );
  }

  return supabase;
}
