import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath, signInPath } from "@/lib/auth/paths";
import { createClient } from "@/lib/supabase/server";

/**
 * Where the sign-in email's link lands. Handles both link styles:
 * - `token_hash` + `type`: Papatya's email template (works on any device);
 * - `code`: Supabase's default template (PKCE, same browser only).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  const supabase = await createClient();
  if (supabase) {
    const { error } =
      tokenHash && type
        ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
        : code
          ? await supabase.auth.exchangeCodeForSession(code)
          : { error: new Error("No token in sign-in link") };

    if (!error) return NextResponse.redirect(new URL(next, request.url));
    console.error("Sign-in link failed", error.message);
  }

  const failed = new URL(signInPath, request.url);
  failed.searchParams.set("error", "link");
  return NextResponse.redirect(failed);
}
