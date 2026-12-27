import { useEffect, useState } from "react";
import { Check, Copy, LoaderCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EntrySummary } from "@/data";
import { installPreference } from "@/lib/store";
import { installCommands } from "@/lib/registry";

type Props = ({ text: string; entries?: never } | { entries: EntrySummary[]; text?: never }) & {
  className?: string;
  label?: string;
  showLabel?: boolean;
};

export function CopyButton({
  text,
  entries,
  label = "Copy install command",
  className,
  showLabel,
}: Props) {
  const [state, setState] = useState<"idle" | "loading" | "copied" | "error">("idle");
  const [manual, setManual] = useState("");
  useEffect(() => {
    if (state !== "copied" && state !== "error") return;
    const t = setTimeout(() => setState("idle"), state === "error" ? 4500 : 1800);
    return () => clearTimeout(t);
  }, [state]);
  async function copy() {
    setState("loading");
    let value = text;
    try {
      if (entries) value = await installCommands(entries, installPreference.getSnapshot()[0]);
      if (!value) throw Error("Nothing to copy");
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      if (value) {
        setManual(value);
        setState("idle");
      } else setState("error");
    }
  }
  const message =
    state === "error"
      ? "Couldn’t load commands. Try again."
      : state === "copied"
        ? "Copied"
        : state === "loading"
          ? "Loading…"
          : "";
  return (
    <>
      <button
        type="button"
        title={message || label}
        aria-label={message || label}
        aria-disabled={state === "loading"}
        className={cn(showLabel ? "vault-control" : "vault-icon", className)}
        onClick={state === "loading" ? undefined : copy}
      >
        {state === "copied" ? (
          <Check size={16} className="text-accent-text" />
        ) : state === "loading" ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <Copy size={16} />
        )}
        {showLabel && (message || label)}
      </button>
      <span
        role="status"
        className={
          state === "error" || (!showLabel && state === "copied") ? "vault-notice" : "sr-only"
        }
      >
        {message}
      </span>
      {manual && (
        <dialog
          ref={(el) => {
            if (el && !el.open) {
              el.showModal();
              el.querySelector("textarea")?.select();
            }
          }}
          onClose={() => setManual("")}
          aria-label="Copy manually"
          className="m-auto w-[min(90vw,32rem)] space-y-3 rounded-2xl border border-border bg-panel p-5 text-sm text-fg backdrop:bg-black/50"
        >
          <div className="flex items-center justify-between">
            <p>Clipboard unavailable. Copy the selected text.</p>
            <button
              type="button"
              aria-label="Close"
              onClick={(e) => e.currentTarget.closest("dialog")?.close()}
              className="vault-icon"
            >
              <X size={16} />
            </button>
          </div>
          <textarea
            readOnly
            rows={Math.min(12, manual.split("\n").length + 2)}
            className="w-full rounded-lg bg-bg p-3 font-mono"
            value={manual}
            onFocus={(e) => e.target.select()}
            aria-label="Text to copy"
          />
        </dialog>
      )}
    </>
  );
}
