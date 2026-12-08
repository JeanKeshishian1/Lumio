import type { Metadata } from "next";
import Link from "next/link";

import { safeNextPath } from "@/lib/auth/paths";
import { createClient } from "@/lib/supabase/server";

import { signOut } from "./actions";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in · Papatya" };

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  const params = await searchParams;
  const next = safeNextPath(
    typeof params.next === "string" ? params.next : null,
  );
  const linkFailed = params.error === "link";

  const supabase = await createClient();
  const { data } = supabase ? await supabase.auth.getClaims() : { data: null };
  const email = data?.claims?.email;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-4xl font-semibold">
          Welcome to Papatya
        </h1>
        <p className="text-muted">
          Sign in with your email. No password needed.
        </p>
      </div>

      <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
        {!supabase ? (
          <p role="status">
            Sign-in isn&apos;t set up yet. Add the Supabase settings described
            in the README, then reload.
          </p>
        ) : email ? (
          <div className="flex flex-col gap-3">
            <p>
              You&apos;re signed in as <strong>{email}</strong>.
            </p>
            <Link
              href={next}
              className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-5 font-bold"
            >
              Continue
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="text-accent-strong min-h-11 w-full rounded-full px-5 text-sm font-semibold"
              >
                Sign out
              </button>
            </form>
          </div>
        ) : (
          <>
            {linkFailed ? (
              <p role="alert" className="text-danger text-sm font-semibold">
                That sign-in link didn&apos;t work. It may have expired or been
                used already, so ask for a new one below.
              </p>
            ) : null}
            <SignInForm next={next} />
          </>
        )}
      </section>
    </main>
  );
}
