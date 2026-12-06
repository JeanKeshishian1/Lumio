/**
 * Supabase connection settings, read from env vars at request time.
 *
 * These are plain runtime env vars (not NEXT_PUBLIC_), so they can be set or
 * changed in the Cloudflare dashboard without a rebuild. Sign-in runs on the
 * server, so the browser never needs them.
 *
 * Returns null while Supabase isn't set up yet, so the app still loads (with
 * sign-in turned off) on a fresh deploy.
 */
export type SupabaseConfig = { url: string; publishableKey: string };

export function getSupabaseConfig(
  env: Record<string, string | undefined> = process.env,
): SupabaseConfig | null {
  const url = env.SUPABASE_URL?.trim();
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}
