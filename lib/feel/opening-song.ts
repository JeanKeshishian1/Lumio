/**
 * The opening song (docs/PLAN.md 3.12, owner's request): six seconds of
 * "Papatya Gibisin" when the app opens, once per visit (a browser session),
 * not on every screen change.
 */

/** The clip, 0:17 to 0:23 of the song, in public/sounds/. */
export const OPENING_SONG_URL = "/sounds/papatya-gibisin.mp3";

/** sessionStorage key: set once the song has played this visit. */
export const OPENING_SONG_KEY = "lumio.openingSong";

/** Whether the song still needs to play this visit. */
export function openingSongDue(storage: Pick<Storage, "getItem"> | undefined) {
  try {
    return storage?.getItem(OPENING_SONG_KEY) !== "played";
  } catch {
    return true;
  }
}

/** Away this long (app in the background), coming back counts as opening. */
export const REOPEN_AFTER_MS = 30 * 60_000;

/** Whether coming back after being hidden since `hiddenAt` is a new opening. */
export function isReopen(hiddenAt: number | undefined, now: number): boolean {
  return hiddenAt !== undefined && now - hiddenAt >= REOPEN_AFTER_MS;
}
