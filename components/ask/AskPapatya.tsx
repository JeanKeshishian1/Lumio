"use client";

import { useRef, useState, useTransition } from "react";

import {
  askPapatya,
  type AskResult,
} from "@/app/(app)/learn/[subject]/[topic]/ask-actions";
import { Markdown } from "@/components/content/Markdown";
import { MAX_QUESTION, type AskTurn } from "@/lib/ask/prompt";

/**
 * Ask Papatya (PLAN 3.12): a short chat about the topic on screen, answered
 * by a model on Workers AI's free tier. The talk stays on this screen only.
 */
export function AskPapatya({
  topicId,
  topicTitle,
  nickname,
}: {
  topicId: string;
  topicTitle: string;
  /** Savage mode: a nickname from the lines file, added to the title. */
  nickname?: string;
}) {
  const title = nickname ? `Ask Papatya, ${nickname}` : "Ask Papatya";
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<AskTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();
  const [left, setLeft] = useState<number>();
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  function send() {
    const question = draft.trim();
    if (!question || pending) return;
    const history = turns;
    setTurns([...history, { role: "user", content: question }]);
    setDraft("");
    setError(undefined);
    startTransition(async () => {
      let result: AskResult;
      try {
        result = await askPapatya(topicId, question, history);
      } catch {
        result = {
          ok: false,
          error: "Couldn't reach Papatya. Check your connection.",
        };
      }
      if (result.left !== undefined) setLeft(result.left);
      if (result.ok) {
        setTurns((now) => [
          ...now,
          { role: "assistant", content: result.answer },
        ]);
      } else {
        // Give the question back so it can be sent again.
        setTurns(history);
        setDraft(question);
        setError(result.error);
      }
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
        className="rounded-card bg-surface shadow-card flex min-h-11 flex-col gap-1 p-5 text-left"
      >
        <span className="text-lg font-bold">
          <span aria-hidden="true">🌼 </span>
          {title}
        </span>
        <span className="text-muted text-sm">
          Stuck on something in {topicTitle}? Ask a question about it.
        </span>
      </button>
    );
  }

  return (
    <section
      aria-labelledby="ask-papatya"
      className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="ask-papatya" className="text-lg font-bold">
          <span aria-hidden="true">🌼 </span>
          {title}
        </h2>
        <p className="text-muted text-sm">
          Answers come from an AI and can be wrong: the lesson is what counts.
          Your questions aren&apos;t saved.
        </p>
      </div>

      {turns.length ? (
        <ol aria-live="polite" className="flex flex-col gap-3">
          {turns.map((turn, i) =>
            turn.role === "user" ? (
              <li
                key={i}
                className="bg-accent text-accent-contrast max-w-[85%] self-end rounded-2xl rounded-br-md px-4 py-2"
              >
                <span className="sr-only">You: </span>
                {turn.content}
              </li>
            ) : (
              <li
                key={i}
                className="bg-accent-soft max-w-[95%] self-start rounded-2xl rounded-bl-md px-4 py-3"
              >
                <span className="sr-only">Papatya: </span>
                <Markdown source={turn.content} />
              </li>
            ),
          )}
          {pending ? (
            <li className="bg-accent-soft text-muted self-start rounded-2xl rounded-bl-md px-4 py-2">
              Papatya is thinking…
            </li>
          ) : null}
        </ol>
      ) : null}

      {error ? (
        <p role="status" className="text-danger text-sm font-semibold">
          {error}
        </p>
      ) : null}

      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label htmlFor="ask-input" className="sr-only">
          Your question about {topicTitle}
        </label>
        <textarea
          id="ask-input"
          ref={inputRef}
          value={draft}
          maxLength={MAX_QUESTION}
          rows={2}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Ask about this topic…"
          className="border-border bg-bg min-h-11 w-full resize-none rounded-2xl border px-4 py-2"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted text-xs">
            {left !== undefined
              ? `${left} question${left === 1 ? "" : "s"} left today`
              : ""}
          </span>
          <button
            type="submit"
            disabled={pending || !draft.trim()}
            className="bg-accent text-accent-contrast min-h-11 rounded-full px-6 font-bold transition-transform active:scale-95 disabled:opacity-50"
          >
            Ask
          </button>
        </div>
      </form>
    </section>
  );
}
