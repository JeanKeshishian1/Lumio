/**
 * Photo-to-flashcard (docs/PLAN.md 3.14): the learner photographs their
 * notes and a vision model on Cloudflare Workers AI's free tier turns them
 * into flashcards. With Ask Papatya, one of the two places the app calls an
 * AI at runtime. Pure: checking the photo, building the prompt and reading
 * the cards out of the answer.
 */

/**
 * Vision models the Workers Free plan can run, tried in order. Both take
 * OpenAI-style messages with an `image_url` part.
 */
export const PHOTO_MODELS = [
  "@cf/google/gemma-4-26b-a4b-it",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
] as const;

/**
 * Photos a learner may read a day. A photo is roughly 1,000–2,000 input
 * tokens and up to 1,500 out, a few hundred neurons at most, so 5 a day
 * stays far inside the free 10,000 alongside Ask Papatya.
 */
export const PHOTO_DAILY_LIMIT = 5;

/** Most cards made from one photo. */
export const MAX_CARDS = 12;

/** Longest card sides, in characters (matches the photo_cards table). */
export const MAX_FRONT = 300;
export const MAX_BACK = 600;

/** The longest side of the photo the browser sends, in pixels. */
export const PHOTO_MAX_SIDE = 1280;

/** The largest photo accepted, as a data URL (about 1.5 MB of JPEG). */
export const MAX_PHOTO_CHARS = 2_000_000;

/** Longest answer, in tokens. */
export const MAX_ANSWER_TOKENS = 1500;

export type PhotoCard = { front: string; back: string };

/** The photo, if it is a JPEG, PNG or WebP data URL of an allowed size. */
export function cleanPhoto(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length > MAX_PHOTO_CHARS) return undefined;
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(raw)
    ? raw
    : undefined;
}

/** What each model is sent besides the messages. Thinking is turned off. */
export function photoOptions(model: string): Record<string, unknown> {
  return model.includes("gemma")
    ? {
        max_completion_tokens: MAX_ANSWER_TOKENS,
        chat_template_kwargs: { enable_thinking: false },
      }
    : { max_tokens: MAX_ANSWER_TOKENS };
}

/** The messages for the model: the rules, then the photo. */
export function photoMessages(photo: string) {
  const system = [
    "You turn a photo of a learner's study notes into flashcards for a pre-medical entrance exam in biology and chemistry.",
    `Make up to ${MAX_CARDS} cards, only from what the notes say. Each card asks one thing: a short question or term on the front, a short, exact answer on the back.`,
    "Write in English. Keep formulas as plain text (H2O, CO2, Na+).",
    "If the notes are unreadable or are not study notes, return an empty list.",
    'Reply with JSON only, no other text: [{"front": "...", "back": "..."}]',
  ].join("\n");
  return [
    { role: "system", content: system },
    {
      role: "user",
      content: [
        { type: "text", text: "Make flashcards from these notes." },
        { type: "image_url", image_url: { url: photo } },
      ],
    },
  ];
}

function clip(text: string, max: number): string {
  const tidy = text.replace(/\s+/g, " ").trim();
  return tidy.length > max ? `${tidy.slice(0, max - 1)}…` : tidy;
}

/**
 * The cards in a model's answer: the first JSON list in it (code fences
 * and chatter around it are ignored), tidied, without empty or repeated
 * cards, at most MAX_CARDS. Undefined if there is no list to read.
 */
export function readCards(answer: string): PhotoCard[] | undefined {
  const start = answer.indexOf("[");
  const end = answer.lastIndexOf("]");
  if (start === -1 || end <= start) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(answer.slice(start, end + 1));
  } catch {
    return undefined;
  }
  if (!Array.isArray(parsed)) return undefined;
  return cleanCards(parsed);
}

/** Cards checked and tidied (also used for cards the learner edited). */
export function cleanCards(raw: unknown): PhotoCard[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cards: PhotoCard[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const { front, back } = item as { front?: unknown; back?: unknown };
    if (typeof front !== "string" || typeof back !== "string") continue;
    const card = { front: clip(front, MAX_FRONT), back: clip(back, MAX_BACK) };
    const key = card.front.toLowerCase();
    if (!card.front || !card.back || seen.has(key)) continue;
    seen.add(key);
    cards.push(card);
    if (cards.length === MAX_CARDS) break;
  }
  return cards;
}
