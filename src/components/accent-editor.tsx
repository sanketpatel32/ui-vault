import { useState } from "react";
import { Palette, X } from "lucide-react";
import { accentCss, accentPair, parseHex, type Accent } from "@/lib/accent";
import { CopyAction } from "./copy-action";

export function AccentEditor({
  accent,
  change,
  close,
}: {
  accent: Accent;
  change: (color: Accent) => void;
  close: () => void;
}) {
  const pair = accentPair(accent);
  const [draft, setDraft] = useState<string>();
  const value = draft ?? pair?.color ?? "";
  const hex = parseHex(value);
  const preview = hex ? accentPair(hex) : null;
  const invalid = !!value && !hex;
  function apply() {
    if (draft !== undefined && hex && hex !== pair?.color) change(hex);
    setDraft(undefined);
  }
  return (
    <form
      className="flex min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-2 p-3 sm:px-6 border-t border-border bg-panel"
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      <label className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-bg">
        <input
          type="color"
          aria-label="Choose accent color"
          className="size-8 cursor-pointer bg-transparent p-0.5"
          value={preview?.color ?? pair?.color ?? "#386bea"}
          onChange={(e) => {
            change(parseHex(e.target.value)!);
            setDraft(undefined);
          }}
        />
      </label>
      <input
        type="text"
        title="Enter 3 or 6 hex digits"
        aria-label="Accent hex code"
        autoComplete="off"
        placeholder="#386bea"
        className="w-24 sm:w-28 rounded-md border border-border bg-bg px-2 h-9 font-mono text-base sm:text-sm"
        maxLength={7}
        value={value}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          const next = parseHex(raw);
          if (next && next !== pair?.color) change(next);
        }}
        onBlur={apply}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            setDraft(undefined);
            close();
          }
        }}
        aria-invalid={invalid}
      />
      {preview ? (
        <div className="inline-flex items-center gap-2 max-sm:order-last">
          <span
            className="rounded-md px-2.5 py-1.5 text-sm font-semibold"
            style={{ color: preview.ink, backgroundColor: preview.color }}
          >
            Aa
          </span>
          <span
            className="text-xs text-muted-fg tabular-nums"
            title="Contrast between the accent and its text"
            role="status"
          >
            Contrast {preview.ratio.toFixed(2)}∶1
          </span>
          <CopyAction text={accentCss(preview)} key={preview.color} label="Copy CSS" showLabel />
        </div>
      ) : invalid ? (
        <span role="alert" className="text-xs text-warning-text max-sm:order-last">
          Use 3 or 6 hex digits.
        </span>
      ) : (
        <span className="text-xs text-muted-fg max-sm:order-last">
          Pick a color or enter a hex code.
        </span>
      )}
      <button type="button" aria-label="Close accent editor" className="vault-icon" onClick={close}>
        <X size={16} />
      </button>
    </form>
  );
}

export function AccentButton({
  accent,
  open,
  toggle,
}: {
  accent: Accent;
  open: boolean;
  toggle: () => void;
}) {
  const custom = accent.startsWith("#") && accentPair(accent);
  return (
    <button
      type="button"
      className="vault-icon aria-expanded:bg-muted aria-expanded:text-fg sm:w-auto sm:px-2.5"
      aria-expanded={open}
      title="Customize accent and copy CSS"
      aria-label="Custom accent"
      onClick={toggle}
    >
      {custom ? (
        <span
          aria-hidden
          className="grid size-5 place-items-center rounded-full ring-1 ring-fg ring-offset-2 ring-offset-panel"
          style={{ backgroundColor: custom.color, color: custom.ink }}
        >
          <Palette size={14} />
        </span>
      ) : (
        <Palette size={16} />
      )}
      <span className="hidden text-xs font-medium sm:inline">
        {custom ? custom.color : "Custom"}
      </span>
    </button>
  );
}
