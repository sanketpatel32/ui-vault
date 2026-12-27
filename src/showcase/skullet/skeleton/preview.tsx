// UI Vault example · Skullet 0.0.3 (MIT) · 2026-12-28
// https://skullet.lochie.me/
"use client";
import { useEffect, useState } from "react";
import { Skeleton, SkulletProvider } from "skullet/react";

type FileRow = { name: string; type: string; size: string; tint: string };
const sample: FileRow[] = [
  { name: "Illustrations", type: "SVG", size: "624 KB", tint: "#206653" },
  { name: "Release notes", type: "MD", size: "12 KB", tint: "#6455aa" },
  { name: "Product shots", type: "ZIP", size: "4.7 MB", tint: "#9d4829" },
];
type State = "Loaded" | "Skeleton" | "Empty" | "Error";

export function RecentFiles({
  state,
  files,
  retry,
}: {
  state: State;
  files: FileRow[];
  retry: () => void;
}) {
  return (
    <Skeleton
      loading={state === "Skeleton"}
      label="Loading recent files"
      empty={state === "Empty" || (!files.length && state === "Loaded")}
      emptyMessage={
        <div className="grid min-h-44 place-content-center gap-1 text-center">
          <strong>No recent files</strong>
          <span className="text-xs">Files you open will appear here.</span>
        </div>
      }
      error={
        state === "Error" ? (
          <div className="grid min-h-44 place-content-center justify-items-center gap-3">
            <p role="alert">Couldn’t load recent files.</p>
            <button
              type="button"
              className="cursor-pointer rounded-lg border px-3 py-2"
              onClick={retry}
            >
              Try again
            </button>
          </div>
        ) : undefined
      }
    >
      <ul className="space-y-1">
        {(state === "Skeleton" && !files.length ? sample : files).map((file) => (
          <li key={file.name} className="flex min-h-14 items-center gap-3 py-2">
            <span
              className="grid size-10 shrink-0 place-items-center rounded-xl text-[10px] font-semibold text-white"
              style={{ backgroundColor: file.tint }}
            >
              {file.type}
            </span>
            <span className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere]">{file.name}</span>
            <span className="shrink-0 text-xs tabular-nums text-zinc-600 dark:text-zinc-300">
              {file.size}
            </span>
          </li>
        ))}
      </ul>
    </Skeleton>
  );
}

export default function Preview() {
  const [state, setState] = useState<State>("Loaded");
  const [waiting, setWaiting] = useState(false);
  const [animation, setAnimation] = useState<"shimmer" | "pulse" | "none">("shimmer");
  const [reveal, setReveal] = useState<"smart" | "together" | "sequence" | "sweep">("smart");
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      setState("Loaded");
      setWaiting(false);
    }, 1400);
    return () => clearTimeout(timer);
  }, [waiting]);
  function choose(next: State) {
    setWaiting(false);
    setState(next);
  }
  function replay() {
    setState("Skeleton");
    setWaiting(true);
  }
  return (
    <div className="w-full min-w-0 max-w-md rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Recent files</h2>
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white dark:bg-teal-300 dark:text-teal-950"
          onClick={waiting ? () => choose("Loaded") : replay}
        >
          {waiting ? "Show now" : "Replay load"}
        </button>
      </div>
      <SkulletProvider
        theme={{
          animation,
          radius: "6px",
          light: { base: "rgb(135 135 148 / .28)", highlight: "rgb(255 255 255 / .32)" },
          dark: { base: "rgb(160 160 176 / .25)", highlight: "rgb(255 255 255 / .17)" },
        }}
        reveal={reveal}
      >
        <div className="my-3 min-h-44">
          <RecentFiles state={state} files={sample} retry={replay} />
        </div>
      </SkulletProvider>
      <div
        role="group"
        aria-label="Preview state"
        className="flex flex-wrap gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800"
      >
        {(["Loaded", "Skeleton", "Empty", "Error"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={state === mode}
            className="min-h-9 flex-1 cursor-pointer rounded-md px-2 text-xs font-medium aria-pressed:bg-white aria-pressed:shadow-sm dark:aria-pressed:bg-zinc-950"
            onClick={() => choose(mode)}
          >
            {mode}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <label className="grid min-w-0 gap-1.5">
          Skeleton style
          <select
            value={animation}
            onChange={(e) => setAnimation(e.target.value as typeof animation)}
            className="h-9 min-w-0 cursor-pointer rounded-lg border border-zinc-300 bg-white px-2 dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="shimmer">Shimmer</option>
            <option value="pulse">Pulse</option>
            <option value="none">Static</option>
          </select>
        </label>
        <label className="grid min-w-0 gap-1.5">
          Reveal
          <select
            value={reveal}
            onChange={(e) => setReveal(e.target.value as typeof reveal)}
            className="h-9 min-w-0 cursor-pointer rounded-lg border border-zinc-300 bg-white px-2 dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="smart">Smart</option>
            <option value="together">Together</option>
            <option value="sequence">Sequence</option>
            <option value="sweep">Sweep</option>
          </select>
        </label>
      </div>
    </div>
  );
}
