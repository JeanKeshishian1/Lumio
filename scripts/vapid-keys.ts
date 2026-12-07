/**
 * Prints a fresh VAPID key pair for Web Push (docs/PLAN.md 3.5):
 *   npm run vapid:keys
 * Put VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in .env.local / .dev.vars and
 * on the Cloudflare Worker (the private key as a secret). Generate once:
 * changing keys later turns notifications off on every device.
 */
import { toBase64Url } from "../lib/push/base64url";

async function main() {
  const pair = (await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign"],
  )) as CryptoKeyPair;
  const raw = new Uint8Array(
    await crypto.subtle.exportKey("raw", pair.publicKey),
  );
  const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  console.log(`VAPID_PUBLIC_KEY=${toBase64Url(raw)}`);
  console.log(`VAPID_PRIVATE_KEY=${jwk.d}`);
}

void main();
