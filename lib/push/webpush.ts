import { fromBase64Url, toBase64Url } from "./base64url";

/**
 * Web Push with the platform's WebCrypto only (no Node APIs, so it runs on
 * Cloudflare Workers): message encryption (RFC 8291, aes128gcm) and VAPID
 * (RFC 8292). Keys are base64url, as browsers and `web-push` print them.
 */
export type PushSubscriptionKeys = {
  endpoint: string;
  /** The browser's P-256 public key (65 bytes, uncompressed). */
  p256dh: string;
  /** The browser's 16-byte auth secret. */
  auth: string;
};

export type VapidKeys = {
  publicKey: string;
  privateKey: string;
  /** Contact for the push service: a mailto: or https: URL. */
  subject: string;
};

const RECORD_SIZE = 4096;
const encoder = new TextEncoder();

function concat(...parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

async function hkdf(
  salt: Uint8Array<ArrayBuffer>,
  ikm: Uint8Array<ArrayBuffer>,
  info: Uint8Array<ArrayBuffer>,
  bytes: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt, info },
    key,
    bytes * 8,
  );
  return new Uint8Array(bits);
}

/** A P-256 private key from its raw 32-byte d and 65-byte public key. */
function privateJwk(d: Uint8Array, publicKey: Uint8Array): JsonWebKey {
  return {
    kty: "EC",
    crv: "P-256",
    d: toBase64Url(d),
    x: toBase64Url(publicKey.slice(1, 33)),
    y: toBase64Url(publicKey.slice(33, 65)),
    ext: true,
  };
}

/**
 * Encrypts a payload for one subscription (RFC 8291). `sender` and `salt`
 * are only passed by tests, to check against the RFC's example.
 */
export async function encryptPayload(
  payload: Uint8Array,
  subscription: Pick<PushSubscriptionKeys, "p256dh" | "auth">,
  sender?: { privateKey: string; publicKey: string },
  fixedSalt?: Uint8Array<ArrayBuffer>,
): Promise<Uint8Array<ArrayBuffer>> {
  const uaPublic = fromBase64Url(subscription.p256dh);
  const authSecret = fromBase64Url(subscription.auth);

  let asPrivate: CryptoKey;
  let asPublic: Uint8Array<ArrayBuffer>;
  if (sender) {
    asPublic = fromBase64Url(sender.publicKey);
    asPrivate = await crypto.subtle.importKey(
      "jwk",
      privateJwk(fromBase64Url(sender.privateKey), asPublic),
      { name: "ECDH", namedCurve: "P-256" },
      false,
      ["deriveBits"],
    );
  } else {
    const pair = (await crypto.subtle.generateKey(
      { name: "ECDH", namedCurve: "P-256" },
      true,
      ["deriveBits"],
    )) as CryptoKeyPair;
    asPrivate = pair.privateKey;
    asPublic = new Uint8Array(
      await crypto.subtle.exportKey("raw", pair.publicKey),
    );
  }

  const uaKey = await crypto.subtle.importKey(
    "raw",
    uaPublic,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    [],
  );
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "ECDH", public: uaKey },
      asPrivate,
      256,
    ),
  );

  const keyInfo = concat(encoder.encode("WebPush: info\0"), uaPublic, asPublic);
  const ikm = await hkdf(authSecret, ecdhSecret, keyInfo, 32);
  const salt = fixedSalt ?? crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(
    salt,
    ikm,
    encoder.encode("Content-Encoding: aes128gcm\0"),
    16,
  );
  const nonce = await hkdf(
    salt,
    ikm,
    encoder.encode("Content-Encoding: nonce\0"),
    12,
  );

  // One record: the payload, then the 0x02 "last record" delimiter.
  const plaintext = concat(payload, new Uint8Array([2]));
  if (plaintext.length + 16 > RECORD_SIZE) {
    throw new Error("Push payload is too long.");
  }
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, [
    "encrypt",
  ]);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, plaintext),
  );

  const header = new Uint8Array(21);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, RECORD_SIZE);
  header[20] = asPublic.length;
  return concat(header, asPublic, ciphertext);
}

/** The VAPID Authorization header for a push service (RFC 8292). */
export async function vapidAuthorization(
  endpoint: string,
  vapid: VapidKeys,
  now: Date,
): Promise<string> {
  const publicKey = fromBase64Url(vapid.publicKey);
  const key = await crypto.subtle.importKey(
    "jwk",
    privateJwk(fromBase64Url(vapid.privateKey), publicKey),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const part = (value: object) =>
    toBase64Url(encoder.encode(JSON.stringify(value)));
  const unsigned = `${part({ typ: "JWT", alg: "ES256" })}.${part({
    aud: new URL(endpoint).origin,
    exp: Math.floor(now.getTime() / 1000) + 12 * 60 * 60,
    sub: vapid.subject,
  })}`;
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      encoder.encode(unsigned),
    ),
  );
  return `vapid t=${unsigned}.${toBase64Url(signature)}, k=${vapid.publicKey}`;
}

export type PushResult =
  | { ok: true }
  /** The subscription is gone (404/410): delete it. */
  | { ok: false; gone: true; status: number }
  | { ok: false; gone: false; status: number };

/** Sends one notification. The payload is JSON the service worker reads. */
export async function sendPush(
  subscription: PushSubscriptionKeys,
  payload: object,
  vapid: VapidKeys,
  options: { ttlSeconds?: number; now?: Date } = {},
): Promise<PushResult> {
  const body = await encryptPayload(
    encoder.encode(JSON.stringify(payload)),
    subscription,
  );
  const response = await fetch(subscription.endpoint, {
    method: "POST",
    headers: {
      Authorization: await vapidAuthorization(
        subscription.endpoint,
        vapid,
        options.now ?? new Date(),
      ),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: String(options.ttlSeconds ?? 4 * 60 * 60),
      Urgency: "normal",
    },
    body,
  });
  if (response.ok) return { ok: true };
  const gone = response.status === 404 || response.status === 410;
  return { ok: false, gone, status: response.status };
}
