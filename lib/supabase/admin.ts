import { createClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

/**
 * Supabase client with the secret key, for scheduled jobs only. It
 * bypasses RLS, so every query must name the profile it acts for. Null
 * when the secret key isn't set.
 */
export function createAdminClient(
  env: Record<string, string | undefined> = process.env,
) {
  const url = env.SUPABASE_URL?.trim();
  const secretKey = env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !secretKey) return null;
  return createClient<Database>(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
