// UI Vault example · Base UI 1.7.0 (MIT) · 2026-12-28
// https://base-ui.com/react/components/switch
"use client";
import { useState } from "react";
import { Switch } from "@base-ui/react/switch";

export default function Preview() {
  const [quiet, setQuiet] = useState(true);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-xl text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-400/15"
          >
            <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
              <path d="M21 15A9.5 9.5 0 0 1 9 3a9.5 9.5 0 1 0 12 12Z" />
            </svg>
          </span>
          <div>
            <strong>Quiet hours</strong>
            <div className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">10 PM – 7 AM</div>
          </div>
        </div>
        <Switch.Root
          aria-label="Quiet hours"
          checked={quiet}
          onCheckedChange={setQuiet}
          className={
            "flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 " +
            (quiet ? "bg-blue-600 justify-end" : "bg-zinc-500 justify-start")
          }
        >
          <Switch.Thumb className="block size-5 rounded-full bg-white shadow-sm" />
        </Switch.Root>
      </div>
      <p aria-live="polite" className="mt-4 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        {quiet ? "Only priority alerts will get through." : "All notifications are allowed."}
      </p>
    </div>
  );
}
