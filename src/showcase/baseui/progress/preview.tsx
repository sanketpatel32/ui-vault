// UI Vault example · Base UI 1.7.0 (MIT) · 2026-12-28
// https://base-ui.com/react/components/progress
"use client";
import { useState } from "react";
import { Progress } from "@base-ui/react/progress";

export default function Preview() {
  const [done, setDone] = useState(2);
  const steps = ["Create profile", "Set timezone", "Invite team", "Publish workspace"];
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-2">
        <strong>Workspace setup</strong>
        <output className="font-semibold text-blue-700 dark:text-blue-300">{done * 25}%</output>
      </div>
      <Progress.Root
        value={done * 25}
        aria-label="Workspace setup"
        className="my-4 h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
      >
        <Progress.Track className="h-full">
          <Progress.Indicator className="h-full rounded-full bg-blue-500" />
        </Progress.Track>
      </Progress.Root>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
          {done} of 4 steps complete
        </p>
        <button
          type="button"
          onClick={() => setDone(done === 4 ? 0 : done + 1)}
          className={
            done === 4
              ? "cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 font-medium dark:border-white/20"
              : "cursor-pointer rounded-lg px-3 py-2 font-medium bg-blue-600 text-white"
          }
        >
          {steps[done] ?? "Start over"}
        </button>
      </div>
    </div>
  );
}
