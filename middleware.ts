import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

// Next.js 16 prefers proxy.ts, but proxy always runs on the Node.js runtime,
// which OpenNext only supports experimentally on Cloudflare. middleware.ts
// still runs on the edge runtime, which OpenNext supports fully. Rename to
// proxy.ts once OpenNext's Node.js middleware support is stable.
export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Everything except static files and images.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest|txt|js|mp3)$).*)",
  ],
};
