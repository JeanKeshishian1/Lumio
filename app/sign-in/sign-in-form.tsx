"use client";

import { useActionState } from "react";

import { signIn, type SignInState } from "./actions";

const input =
  "min-h-11 w-full rounded-2xl border border-border bg-bg px-4 text-base";
const primary =
  "min-h-11 w-full rounded-full bg-accent px-5 font-bold text-accent-contrast transition-transform active:scale-95 disabled:opacity-60";
const secondary =
  "min-h-11 w-full rounded-full px-5 text-sm font-semibold text-accent-strong";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(
    signIn,
    {
      step: "email",
    },
  );

  return (
    <form action={action} className="flex w-full flex-col gap-3" noValidate>
      <input type="hidden" name="next" value={next} />

      {state.step === "email" ? (
        <>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            className={input}
            aria-describedby={state.error ? "sign-in-error" : undefined}
          />
          <button
            type="submit"
            name="intent"
            value="send"
            disabled={pending}
            className={primary}
          >
            {pending ? "Sending…" : "Email me a sign-in link"}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm" role="status">
            We sent a link and a code to <strong>{state.email}</strong>. Tap the
            link, or type the code here.
          </p>
          <label htmlFor="code" className="text-sm font-medium">
            Code from the email
          </label>
          <input
            id="code"
            name="code"
            type="text"
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9 ]*"
            required
            className={`${input} tracking-[0.3em]`}
            aria-describedby={state.error ? "sign-in-error" : undefined}
          />
          <button
            type="submit"
            name="intent"
            value="verify"
            disabled={pending}
            className={primary}
          >
            {pending ? "Checking…" : "Sign in"}
          </button>
          <button
            type="submit"
            name="intent"
            value="restart"
            formNoValidate
            className={secondary}
          >
            Use a different email
          </button>
        </>
      )}

      {state.error ? (
        <p
          id="sign-in-error"
          role="alert"
          className="text-danger text-sm font-semibold"
        >
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
