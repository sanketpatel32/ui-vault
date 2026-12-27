// UI Vault example · Base UI 1.7.0 (MIT) · 2026-12-28
// https://base-ui.com/react/components/meter
"use client";
import { useState } from "react";
import { Meter } from "@base-ui/react/meter";

export default function Preview() {
  const [backup, setBackup] = useState(true);
  const used = backup ? 76 : 48;
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Meter.Root value={used}>
        <div className="flex items-center justify-between gap-2">
          <Meter.Label className="font-semibold">Storage</Meter.Label>
          <Meter.Value className="text-blue-700 dark:text-blue-300 font-semibold" />
        </div>
        <Meter.Track className="my-3 h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
          <Meter.Indicator className="h-full rounded-full bg-blue-500" />
        </Meter.Track>
      </Meter.Root>
      <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        {100 - used} GB available of 100 GB
      </p>
      <label className="mt-5 flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={backup}
          onChange={(e) => setBackup(e.target.checked)}
          className="size-4 accent-blue-600"
        />
        Include backups (28 GB)
      </label>
    </div>
  );
}
