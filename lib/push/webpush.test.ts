import { describe, expect, it } from "vitest";

import { fromBase64Url, toBase64Url } from "./base64url";
import { encryptPayload, vapidAuthorization } from "./webpush";

// RFC 8291, Appendix A.
const RFC = {
  plaintext: "V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24",
  asPrivate: "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw",
  asPublic:
    "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8",
  uaPublic:
    "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
  auth: "BTBZMqHH6r4Tts7J_aSIgg",
  salt: "DGv6ra1nlYgDCS1FRnbzlw",
  body: "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN",
};

describe("encryptPayload", () => {
  it("matches the RFC 8291 example", async () => {
    const body = await encryptPayload(
      fromBase64Url(RFC.plaintext),
      { p256dh: RFC.uaPublic, auth: RFC.auth },
      { privateKey: RFC.asPrivate, publicKey: RFC.asPublic },
      fromBase64Url(RFC.salt),
    );
    expect(toBase64Url(body)).toBe(RFC.body);
  });

  it("uses a fresh key and salt each time", async () => {
    const sub = { p256dh: RFC.uaPublic, auth: RFC.auth };
    const a = await encryptPayload(new Uint8Array([1, 2, 3]), sub);
    const b = await encryptPayload(new Uint8Array([1, 2, 3]), sub);
    expect(toBase64Url(a)).not.toBe(toBase64Url(b));
    expect(a.length).toBe(16 + 4 + 1 + 65 + 3 + 1 + 16);
  });
});

describe("vapidAuthorization", () => {
  it("signs a JWT for the push service's origin that verifies", async () => {
    const header = await vapidAuthorization(
      "https://fcm.googleapis.com/fcm/send/abc",
      {
        publicKey: RFC.asPublic,
        privateKey: RFC.asPrivate,
        subject: "https://lumio.example",
      },
      new Date("2026-12-07T10:00:00Z"),
    );
    const [, token, k] = /^vapid t=([^,]+), k=(.+)$/.exec(header)!;
    expect(k).toBe(RFC.asPublic);
    const [head, claims, signature] = token.split(".");
    expect(JSON.parse(new TextDecoder().decode(fromBase64Url(claims)))).toEqual(
      {
        aud: "https://fcm.googleapis.com",
        exp: Date.parse("2026-12-07T22:00:00Z") / 1000,
        sub: "https://lumio.example",
      },
    );
    const key = await crypto.subtle.importKey(
      "raw",
      fromBase64Url(RFC.asPublic),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
    expect(
      await crypto.subtle.verify(
        { name: "ECDSA", hash: "SHA-256" },
        key,
        fromBase64Url(signature),
        new TextEncoder().encode(`${head}.${claims}`),
      ),
    ).toBe(true);
  });
});
