import { describe, expect, it } from "vitest";

import { normalizeCode, normalizeEmail, signInErrorMessage } from "./messages";

describe("signInErrorMessage", () => {
  it("explains the single-learner lock", () => {
    expect(
      signInErrorMessage({
        message: "Lumio already has its learner; new sign-ups are closed.",
      }),
    ).toMatch(/only opens for the account/);
    expect(
      signInErrorMessage({ message: "Database error saving new user" }),
    ).toMatch(/only opens for the account/);
    expect(signInErrorMessage({ code: "signup_disabled" })).toMatch(
      /only opens for the account/,
    );
  });

  it("asks to wait on rate limits", () => {
    expect(signInErrorMessage({ status: 429 })).toMatch(/wait a minute/);
    expect(signInErrorMessage({ code: "over_email_send_rate_limit" })).toMatch(
      /wait a minute/,
    );
  });

  it("handles expired or wrong codes", () => {
    expect(signInErrorMessage({ code: "otp_expired" })).toMatch(/new email/);
    expect(
      signInErrorMessage({ message: "Token has expired or is invalid" }),
    ).toMatch(/new email/);
  });

  it("falls back to a generic line", () => {
    expect(signInErrorMessage({ message: "boom" })).toMatch(/try again/);
  });
});

describe("normalizeEmail", () => {
  it("trims and lower-cases", () => {
    expect(normalizeEmail("  Learner@Example.COM ")).toBe(
      "learner@example.com",
    );
  });

  it.each([null, 3, "", "learner", "a@b", "a b@c.d"])("rejects %s", (value) => {
    expect(normalizeEmail(value)).toBeNull();
  });
});

describe("normalizeCode", () => {
  it("accepts 6 to 10 digits, ignoring spaces", () => {
    expect(normalizeCode("123 456")).toBe("123456");
    expect(normalizeCode("12345678")).toBe("12345678");
  });

  it.each([null, "12345", "12345678901", "12a456"])("rejects %s", (value) => {
    expect(normalizeCode(value)).toBeNull();
  });
});
