"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  normalizeCode,
  normalizeEmail,
  signInErrorMessage,
} from "@/lib/auth/messages";
import { safeNextPath, signInPath } from "@/lib/auth/paths";
import { createClient } from "@/lib/supabase/server";

export type SignInState =
  | { step: "email"; error?: string }
  | { step: "code"; email: string; error?: string };

const notConfigured = "Sign-in isn't set up yet.";

/**
 * The sign-in form's one action. The submit button's `intent` picks the step:
 * send the email, check a typed code, or start over with another address.
 */
export async function signIn(
  previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  switch (formData.get("intent")) {
    case "verify":
      return verifySignInCode(previous, formData);
    case "restart":
      return { step: "email" };
    default:
      return sendSignInEmail(previous, formData);
  }
}

/** Step 1: email the learner a sign-in link and code. */
async function sendSignInEmail(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = normalizeEmail(formData.get("email"));
  if (!email)
    return { step: "email", error: "Please enter a valid email address." };

  const supabase = await createClient();
  if (!supabase) return { step: "email", error: notConfigured };

  // The link in the email comes back to /auth/confirm on this same site
  // (localhost in dev, workers.dev in production).
  const origin = (await headers()).get("origin");
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true, // the very first sign-in creates the learner
      emailRedirectTo: origin ? `${origin}/auth/confirm` : undefined,
    },
  });

  if (error) {
    console.error("signInWithOtp failed", error.code, error.message);
    return { step: "email", error: signInErrorMessage(error) };
  }
  return { step: "code", email };
}

/** Step 2 (optional): type the code instead of tapping the link. */
async function verifySignInCode(
  previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = previous.step === "code" ? previous.email : null;
  if (!email) return { step: "email" };

  const token = normalizeCode(formData.get("code"));
  if (!token)
    return { step: "code", email, error: "Codes are 6 to 10 digits." };

  const supabase = await createClient();
  if (!supabase) return { step: "email", error: notConfigured };

  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });
  if (error) {
    console.error("verifyOtp failed", error.code, error.message);
    return { step: "code", email, error: signInErrorMessage(error) };
  }

  const next = formData.get("next");
  redirect(safeNextPath(typeof next === "string" ? next : null));
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect(signInPath);
}
