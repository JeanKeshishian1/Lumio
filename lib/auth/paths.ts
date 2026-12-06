/** Where signed-out visitors are sent. */
export const signInPath = "/sign-in";

/**
 * Pages that work without signing in: the sign-in flow itself, and the
 * offline page the service worker caches.
 */
const publicPrefixes = [signInPath, "/auth/", "/offline"];

export function isPublicPath(pathname: string): boolean {
  return publicPrefixes.some(
    (prefix) =>
      pathname === prefix ||
      pathname.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`),
  );
}

/**
 * Where to go after signing in. Only same-site paths are allowed, so a
 * crafted link can't bounce the learner to another site.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  if (next.includes("\\")) return "/";
  if (isPublicPath(next.split(/[?#]/, 1)[0])) return "/";
  return next;
}
