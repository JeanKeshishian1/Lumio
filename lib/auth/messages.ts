/**
 * Turns Supabase Auth errors into short, friendly sign-in messages.
 * Unknown errors get a gentle generic line; details stay in the server log.
 */
export function signInErrorMessage(error: {
  message?: string;
  code?: string;
  status?: number;
}): string {
  const text = `${error.code ?? ""} ${error.message ?? ""}`.toLowerCase();

  if (
    text.includes("new sign-ups are closed") ||
    text.includes("signup_disabled") ||
    text.includes("signups not allowed") ||
    // How Supabase reports the lock trigger's exception on email sign-up.
    text.includes("database error saving new user")
  ) {
    return "This email can't sign in here. Papatya only opens for the account it was set up with.";
  }
  if (
    error.status === 429 ||
    text.includes("rate_limit") ||
    text.includes("rate limit")
  ) {
    return "Lots of emails just went out. Please wait a minute, then try again.";
  }
  if (
    text.includes("otp_expired") ||
    text.includes("expired") ||
    text.includes("invalid") ||
    text.includes("token")
  ) {
    return "That code didn't work. It may have expired, so ask for a new email.";
  }
  return "Something went wrong signing in. Please try again in a moment.";
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trims and lower-cases an email, or returns null if it doesn't look like one. */
export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return emailPattern.test(email) ? email : null;
}

/** Digits only; Supabase sends 6 to 10 digit codes depending on settings. */
export function normalizeCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.replace(/\s/g, "");
  return /^\d{6,10}$/.test(code) ? code : null;
}
