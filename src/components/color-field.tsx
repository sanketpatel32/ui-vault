import { useState } from "react";
import { parseHex, type Hex } from "@/lib/accent";
import { CopyButton } from "./copy-button";

export function ColorField({
  name,
  color,
  change,
  compact = false,
}: {
  name: string;
  compact?: boolean;
  color: Hex;
  change: (value: Hex) => void;
}) {
  const [draft, setDraft] = useState<string>();
  const parsed = parseHex(draft ?? color);
  function commit() {
    if (draft !== undefined && parsed && parsed !== color) change(parsed);
    setDraft(undefined);
  }
  return (
    <div className="min-w-0 flex-1 space-y-1.5">
      {!compact && <div className="text-xs font-medium text-muted-fg">{name}</div>}
      <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-border bg-bg p-1.5 focus-within:border-ring">
        <input
          type="color"
          aria-label={name + " color"}
          value={color}
          className="size-7 shrink-0 cursor-pointer rounded-md bg-transparent"
          onChange={(e) => {
            setDraft(undefined);
            change(parseHex(e.target.value)!);
          }}
        />
        <input
          aria-label={name + " hex"}
          maxLength={7}
          autoComplete="off"
          spellCheck={false}
          value={draft ?? color}
          aria-invalid={!parsed}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape" && draft !== undefined) {
              e.preventDefault();
              setDraft(undefined);
            }
          }}
          className="min-w-0 flex-1 bg-transparent font-mono text-xs outline-none aria-invalid:text-warning-text"
        />
        {!compact && (
          <CopyButton
            label={"Copy " + name.toLowerCase() + " hex"}
            text={color}
            className="size-7 max-[440px]:hidden"
          />
        )}
      </div>
      {!parsed && (
        <p className="text-xs text-warning-text" role="alert">
          Use 3 or 6 hex digits.
        </p>
      )}
    </div>
  );
}
