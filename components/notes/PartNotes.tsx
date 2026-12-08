"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import {
  addLessonNote,
  editLessonNote,
  removeLessonNote,
} from "@/app/(app)/learn/[subject]/[topic]/notes-actions";
import { MAX_NOTE, cleanQuote } from "@/lib/notes/highlight";
import type { LessonNote } from "@/lib/supabase/notes";

import { showHighlights } from "./highlights";

/**
 * One explanation part with the learner's highlights and notes (PLAN 3.12).
 * Selecting words in the text brings up a bar to highlight them or add a
 * note about them; notes and highlights are listed under the text.
 */
export function PartNotes({
  topicId,
  part,
  notes,
  children,
}: {
  topicId: string;
  part: number;
  notes: LessonNote[];
  children: ReactNode;
}) {
  const textRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string>();
  const [draft, setDraft] = useState<{ quote: string | null; body: string }>();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const quotes = notes.flatMap((n) => (n.quote ? [n.quote] : []));
  const quoteKey = quotes.join("\u0000");

  // Paint this part's highlights.
  useEffect(() => {
    const root = textRef.current;
    if (!root) return;
    return showHighlights(
      `${topicId}:${part}`,
      root,
      quoteKey ? quoteKey.split("\u0000") : [],
    );
  }, [topicId, part, quoteKey]);

  // Notice a selection inside this part's text.
  useEffect(() => {
    const onChange = () => {
      const selection = document.getSelection();
      const root = textRef.current;
      if (
        !selection ||
        selection.isCollapsed ||
        !root ||
        !root.contains(selection.anchorNode) ||
        !root.contains(selection.focusNode)
      ) {
        setSelected(undefined);
        return;
      }
      setSelected(cleanQuote(selection.toString()));
    };
    document.addEventListener("selectionchange", onChange);
    return () => document.removeEventListener("selectionchange", onChange);
  }, []);

  const run = (action: () => Promise<void>, after?: () => void) => {
    setFailed(false);
    startTransition(async () => {
      try {
        await action();
        after?.();
      } catch {
        setFailed(true);
      }
    });
  };

  const highlight = (quote: string) =>
    run(
      () => addLessonNote({ topicId, part, quote, body: null }),
      () => {
        document.getSelection()?.removeAllRanges();
        setSelected(undefined);
      },
    );

  const saveDraft = () => {
    if (!draft) return;
    const body = draft.body.trim();
    if (!body && !draft.quote) return setDraft(undefined);
    run(
      () =>
        addLessonNote({
          topicId,
          part,
          quote: draft.quote,
          body: body || null,
        }),
      () => setDraft(undefined),
    );
  };

  return (
    <>
      <div ref={textRef}>{children}</div>

      {notes.length ? (
        <ul
          aria-label="Your highlights and notes"
          className="flex flex-col gap-2"
        >
          {notes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              disabled={pending}
              onSave={(body) =>
                run(() => editLessonNote({ id: note.id, topicId, body }))
              }
              onDelete={() =>
                run(() => removeLessonNote({ id: note.id, topicId }))
              }
            />
          ))}
        </ul>
      ) : null}

      {draft ? (
        <NoteEditor
          quote={draft.quote}
          value={draft.body}
          busy={pending}
          onChange={(body) => setDraft({ ...draft, body })}
          onSave={saveDraft}
          onCancel={() => setDraft(undefined)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setDraft({ quote: null, body: "" })}
          className="text-accent-strong flex min-h-11 w-fit items-center gap-2 rounded-full px-1 text-sm font-semibold"
        >
          <PenIcon />
          Add a note
        </button>
      )}

      {failed ? (
        <p role="alert" className="text-danger text-sm font-semibold">
          Couldn&apos;t save that. Check your connection and try again.
        </p>
      ) : null}

      {selected && !draft ? (
        <div
          role="toolbar"
          aria-label="Selected words"
          className="bg-surface shadow-card border-border fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-2 rounded-full border p-2 md:bottom-6"
        >
          <button
            type="button"
            disabled={pending}
            // Keep the selection: don't let the tap move focus first.
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => highlight(selected)}
            className="highlight-swatch text-text flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 font-bold"
          >
            Highlight
          </button>
          <button
            type="button"
            disabled={pending}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              setDraft({ quote: selected, body: "" });
              document.getSelection()?.removeAllRanges();
            }}
            className="bg-accent text-accent-contrast flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 font-bold"
          >
            Add note
          </button>
        </div>
      ) : null}
    </>
  );
}

function NoteItem({
  note,
  disabled,
  onSave,
  onDelete,
}: {
  note: LessonNote;
  disabled: boolean;
  onSave: (body: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState<string>();
  if (editing !== undefined) {
    return (
      <li>
        <NoteEditor
          quote={note.quote}
          value={editing}
          busy={disabled}
          onChange={setEditing}
          onSave={() => {
            onSave(editing);
            setEditing(undefined);
          }}
          onCancel={() => setEditing(undefined)}
        />
      </li>
    );
  }
  return (
    <li className="bg-surface-sunken flex flex-col gap-1 rounded-2xl p-3 text-sm">
      {note.quote ? (
        <q className="highlight-swatch w-fit rounded px-1 italic">
          {note.quote}
        </q>
      ) : null}
      {note.body ? <p className="whitespace-pre-line">{note.body}</p> : null}
      <div className="flex gap-1">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setEditing(note.body ?? "")}
          className="text-accent-strong min-h-11 rounded-full px-3 font-semibold"
        >
          {note.body ? "Edit" : "Add note"}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onDelete}
          className="text-muted min-h-11 rounded-full px-3 font-semibold"
        >
          {note.quote && !note.body ? "Remove highlight" : "Delete"}
        </button>
      </div>
    </li>
  );
}

function NoteEditor({
  quote,
  value,
  busy,
  onChange,
  onSave,
  onCancel,
}: {
  quote: string | null;
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="bg-accent-soft flex flex-col gap-2 rounded-2xl p-3">
      {quote ? (
        <q className="highlight-swatch w-fit rounded px-1 text-sm italic">
          {quote}
        </q>
      ) : null}
      <label className="flex flex-col gap-1">
        <span className="text-accent-strong text-sm font-semibold">
          Your note
        </span>
        <textarea
          autoFocus
          rows={3}
          maxLength={MAX_NOTE}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-surface border-border rounded-xl border p-3"
        />
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onSave}
          className="bg-accent text-accent-contrast min-h-11 rounded-full px-5 font-bold disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-muted min-h-11 rounded-full px-4 font-semibold"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function PenIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}
