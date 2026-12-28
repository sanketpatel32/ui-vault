// UI Vault example · Sonner 2.0.8 (MIT) · 2026-12-28
// https://sonner.emilkowal.ski/toast
"use client";
import { useId, useRef, useState } from "react";
import { toast, Toaster } from "sonner";

export default function ClipboardFeedback({ toasterId }: { toasterId?: string } = {}) {
  const channel = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState("npm install sonner");
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState(false);

  async function copy() {
    setBusy(true);
    setManual(false);
    const options = { id: channel, toasterId: toasterId ?? channel, description: "" };
    toast.loading("Copying text…", options);
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard", { ...options, duration: 3000 });
    } catch {
      setManual(true);
      field.current?.focus();
      field.current?.select();
      toast.error("Copy blocked", {
        ...options,
        description: "Use your device’s Copy command.",
        duration: 5000,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="w-full max-w-sm min-w-0 space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      {!toasterId && (
        <Toaster
          id={channel}
          hotkey={["altKey", "KeyC"]}
          richColors
          closeButton
          position="top-center"
        />
      )}
      <label className="grid gap-3 font-semibold">
        Text to copy
        <textarea
          ref={field}
          className="min-h-24 w-full min-w-0 resize-y rounded-xl border border-zinc-300 bg-zinc-50 p-3 font-mono text-base font-normal dark:border-zinc-700 dark:bg-zinc-950 sm:text-sm"
          value={value}
          maxLength={5000}
          readOnly={busy}
          onChange={(e) => {
            setValue(e.target.value);
            setManual(false);
            toast.dismiss(channel);
          }}
        />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={!value.trim() || busy}
          className="min-h-10 cursor-pointer rounded-lg bg-teal-700 px-4 py-2 font-medium text-white disabled:cursor-default disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
          onClick={() => void copy()}
        >
          {busy ? "Copying…" : manual ? "Try again" : "Copy text"}
        </button>
        <span className="text-xs text-zinc-600 dark:text-zinc-300 tabular-nums">
          {value.length} / 5000
        </span>
      </div>
      {manual && (
        <div className="space-y-2 text-sm">
          <p>Automatic copy was blocked. Select the text and use your device’s Copy command.</p>
          <button
            type="button"
            className="min-h-9 cursor-pointer font-medium underline"
            onClick={() => {
              field.current?.focus();
              field.current?.select();
            }}
          >
            Select text
          </button>
        </div>
      )}
    </section>
  );
}
