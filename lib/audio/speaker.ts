/**
 * The one voice that reads aloud, in the browser (docs/PLAN.md 3.12). It uses
 * the Web Speech API that phones and browsers ship for free, so nothing is
 * sent to a paid service. Only one thing is read at a time; starting another
 * stops the first. Shaped for React's useSyncExternalStore.
 *
 * Pausing cancels the voice and remembers the piece it was on, because
 * pause() and resume() are unreliable on Android.
 */
import {
  MAX_CHUNK,
  chunkText,
  parseRate,
  pickVoice,
  type Rate,
} from "./speech";

export type SpeakerState = {
  /** Who is reading: the id the caller passed to play(), or null. */
  owner: string | null;
  status: "idle" | "playing" | "paused";
  rate: Rate;
};

/** localStorage key for the reading speed (keeps the app's old prefix). */
export const RATE_STORAGE_KEY = "lumio.audio.rate";

const listeners = new Set<() => void>();
let state: SpeakerState = { owner: null, status: "idle", rate: 1 };
let chunks: string[] = [];
let index = 0;
/** Bumped on each start/stop so callbacks of an old utterance do nothing. */
let run = 0;
let onDone: (() => void) | undefined;

const IDLE: SpeakerState = { owner: null, status: "idle", rate: 1 };

function set(next: Partial<SpeakerState>) {
  state = { ...state, ...next };
  for (const listener of listeners) listener();
}

/** Whether this browser can read aloud at all. */
export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function loadRate() {
  try {
    state = {
      ...state,
      rate: parseRate(localStorage.getItem(RATE_STORAGE_KEY)),
    };
  } catch {
    // Private mode: keep normal speed.
  }
}

function speakCurrent() {
  const synth = window.speechSynthesis;
  const mine = run;
  if (index >= chunks.length) {
    const done = onDone;
    stop();
    done?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(chunks[index]);
  const voice = pickVoice(synth.getVoices());
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = "en-GB";
  }
  utterance.rate = state.rate;
  utterance.onend = () => {
    if (mine !== run || state.status !== "playing") return;
    index += 1;
    speakCurrent();
  };
  utterance.onerror = (event) => {
    if (mine !== run) return;
    // "interrupted"/"canceled" come from our own cancel(); anything else stops.
    if (event.error !== "interrupted" && event.error !== "canceled") stop();
  };
  synth.speak(utterance);
}

/**
 * Reads `text` aloud for `owner`, from the start. `whenDone` runs once if it
 * reads to the end (not when stopped).
 */
export function play(owner: string, text: string, whenDone?: () => void) {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  run += 1;
  chunks = chunkText(text, MAX_CHUNK);
  index = 0;
  onDone = whenDone;
  set({ owner, status: "playing" });
  speakCurrent();
}

export function pause() {
  if (!canSpeak() || state.status !== "playing") return;
  run += 1;
  window.speechSynthesis.cancel();
  set({ status: "paused" });
}

export function resume() {
  if (!canSpeak() || state.status !== "paused") return;
  run += 1;
  set({ status: "playing" });
  speakCurrent();
}

export function stop() {
  run += 1;
  chunks = [];
  index = 0;
  onDone = undefined;
  if (canSpeak()) window.speechSynthesis.cancel();
  if (state.status !== "idle") set({ owner: null, status: "idle" });
}

/** Changes the speed and saves it; the current piece restarts at it. */
export function setRate(rate: Rate) {
  try {
    localStorage.setItem(RATE_STORAGE_KEY, String(rate));
  } catch {
    // Not saved, but still used for now.
  }
  set({ rate });
  if (state.status === "playing") {
    run += 1;
    window.speechSynthesis.cancel();
    speakCurrent();
  }
}

let loaded = false;

export const speaker = {
  subscribe(onChange: () => void): () => void {
    if (!loaded && canSpeak()) {
      loaded = true;
      loadRate();
      // Some browsers load their voices late; asking once starts that.
      window.speechSynthesis.getVoices();
    }
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  },
  getSnapshot: (): SpeakerState => state,
  getServerSnapshot: (): SpeakerState => IDLE,
};
