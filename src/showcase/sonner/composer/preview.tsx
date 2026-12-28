// UI Vault example · Sonner 2.0.8 (MIT) · 2026-12-28
// https://sonner.emilkowal.ski/toast
"use client";
import { useId, useState } from "react";
import { toast, Toaster } from "sonner";

const tones = ["success", "info", "warning", "error"] as const;
const positions = [
  "bottom-center",
  "top-center",
  "bottom-right",
  "top-right",
  "bottom-left",
  "top-left",
] as const;

export default function ToastComposer({ toasterId }: { toasterId?: string } = {}) {
  const channel = useId();
  const [tone, setTone] = useState<(typeof tones)[number]>("success");
  const [position, setPosition] = useState<(typeof positions)[number]>("bottom-center");
  const [message, setMessage] = useState("Changes saved");
  const [duration, setDuration] = useState(4000);
  const [feedback, setFeedback] = useState("");
  const text = message.trim();
  const literal = JSON.stringify(text).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
  const snippet = [
    'import { toast, Toaster } from "sonner";',
    "",
    "export default function Notify() {",
    "  return <>",
    '    <Toaster richColors closeButton position="' + position + '" />',
    '    <button type="button" onClick={() => toast.' +
      tone +
      "(" +
      literal +
      ", { duration: " +
      duration +
      " })}>Notify</button>",
    "  </>;",
    "}",
  ].join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText('"use client";\n' + snippet);
      setFeedback("Copied the React example.");
    } catch {
      setFeedback("Select the code below to copy it manually.");
    }
  }

  return (
    <section
      className="w-full max-w-sm min-w-0 space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      onChange={() => setFeedback("")}
    >
      {!toasterId && (
        <Toaster
          id={channel}
          hotkey={["altKey", "KeyN"]}
          richColors
          closeButton
          position={position}
        />
      )}
      <h2 className="font-semibold">Toast composer</h2>
      <label className="grid gap-1.5">
        Message
        <input
          className="h-10 w-full min-w-0 rounded-lg border border-zinc-300 bg-zinc-50 px-2 text-base sm:text-sm dark:border-zinc-600 dark:bg-zinc-950"
          maxLength={140}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <label className="grid min-w-0 flex-1 basis-24 gap-1.5">
          Tone
          <select
            className="h-10 w-full min-w-0 rounded-lg border border-zinc-300 bg-zinc-50 px-2 text-base sm:text-sm dark:border-zinc-600 dark:bg-zinc-950"
            value={tone}
            onChange={(e) => setTone(tones[e.target.selectedIndex])}
          >
            {tones.map((value) => (
              <option key={value} value={value}>
                {value[0].toUpperCase() + value.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid min-w-0 flex-1 basis-36 gap-1.5">
          Position
          <select
            className="h-10 w-full min-w-0 rounded-lg border border-zinc-300 bg-zinc-50 px-2 text-base sm:text-sm dark:border-zinc-600 dark:bg-zinc-950"
            value={position}
            onChange={(e) => {
              toast.dismiss(channel);
              setPosition(positions[e.target.selectedIndex]);
            }}
          >
            {positions.map((value) => (
              <option key={value} value={value}>
                {value[0].toUpperCase() + value.slice(1).replace("-", " ")}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="flex min-h-9 flex-wrap items-center gap-2">
        Duration
        <input
          type="range"
          min={2000}
          max={10000}
          step={1000}
          value={duration}
          aria-valuetext={duration / 1000 + " seconds"}
          onChange={(e) => setDuration(e.target.valueAsNumber)}
          className="h-8 min-w-10 flex-1 cursor-pointer accent-teal-600"
        />
        <span className="tabular-nums">{duration / 1000} s</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="min-h-10 cursor-pointer rounded-lg bg-teal-700 px-4 py-2 font-medium text-white disabled:cursor-default disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
          disabled={!text}
          onClick={() =>
            toast[tone](text, { id: channel, toasterId: toasterId ?? channel, duration, position })
          }
        >
          Show toast
        </button>
        <button
          type="button"
          className="min-h-10 cursor-pointer rounded-lg border border-zinc-300 px-3 disabled:opacity-50 dark:border-zinc-600"
          disabled={!text}
          onClick={() => void copy()}
        >
          Copy React code
        </button>
      </div>
      {feedback && (
        <p role="status" className="text-xs">
          {feedback}
        </p>
      )}
      <details>
        <summary className="cursor-pointer text-xs font-medium">View React code</summary>
        <pre
          tabIndex={0}
          className="mt-2 max-h-40 overflow-auto rounded-lg bg-zinc-950 p-3 text-xs text-white"
        >
          {'"use client";\n' + snippet}
        </pre>
      </details>
    </section>
  );
}
