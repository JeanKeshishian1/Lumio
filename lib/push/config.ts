import type { VapidKeys } from "./webpush";

/**
 * VAPID keys from runtime env vars (generate with `npm run vapid:keys`).
 * The public key goes to the browser when it subscribes; the private key
 * is a secret. Null until both are set, and notifications stay off.
 */
export function getVapidKeys(
  env: Record<string, string | undefined> = process.env,
): VapidKeys | null {
  const publicKey = env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = env.VAPID_PRIVATE_KEY?.trim();
  const subject = env.VAPID_SUBJECT?.trim();
  if (!publicKey || !privateKey || !subject) return null;
  return { publicKey, privateKey, subject };
}
