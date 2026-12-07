import { getSection, getSubject } from "@/lib/content";

/**
 * A review filter from the URL: a subject ID (bio) or a section ID
 * (bio.botany). Anything else means no filter.
 */
export function readScope(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  return getSubject(raw) || getSection(raw) ? raw : undefined;
}

/** The scope's title, e.g. "Botany". */
export function scopeTitle(scope: string): string {
  return getSection(scope)?.title ?? getSubject(scope)?.title ?? scope;
}
