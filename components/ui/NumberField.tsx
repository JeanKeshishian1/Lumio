"use client";

import { toggleSign } from "@/lib/learn/number-input";

/**
 * A number box for answers: opens the phone's decimal keypad, shows the
 * unit beside it, and has a ± button because that keypad has no minus key
 * on iPhone. Parse the value with parseNumberInput.
 */
export function NumberField({
  id,
  value,
  onChange,
  unit,
  disabled = false,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  disabled?: boolean;
  describedBy?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(toggleSign(value))}
        disabled={disabled}
        aria-label="Make negative or positive"
        className="border-border bg-bg text-text flex size-12 shrink-0 items-center justify-center rounded-2xl border text-xl font-bold disabled:opacity-70"
      >
        ±
      </button>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        inputMode="decimal"
        autoComplete="off"
        disabled={disabled}
        aria-describedby={describedBy}
        className="border-border bg-bg min-h-12 w-full min-w-0 rounded-2xl border px-4 text-lg tabular-nums disabled:opacity-70"
      />
      {unit ? (
        <span className="text-muted shrink-0 font-semibold">{unit}</span>
      ) : null}
    </div>
  );
}
