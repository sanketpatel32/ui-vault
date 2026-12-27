// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/switch
"use client";
import { useState } from "react";
import { Switch, Field, Label, Description } from "@headlessui/react";

export default function Preview() {
  const [quiet, setQuiet] = useState(true);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Field className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200"
        >
          <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor">
            <path d="M21 15A9.5 9.5 0 0 1 9 3a9.5 9.5 0 1 0 12 12Z" />
          </svg>
        </span>
        <div>
          <Label className="font-semibold">Quiet hours</Label>
          <Description className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            10 PM – 7 AM
          </Description>
        </div>
        <Switch
          checked={quiet}
          onChange={setQuiet}
          className="group ml-auto flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-zinc-500 p-1 data-checked:justify-end data-checked:bg-teal-600"
        >
          <span className="size-5 rounded-full bg-white shadow-sm" />
        </Switch>
      </Field>
      <p className="mt-4 text-xs leading-5 text-zinc-600 dark:text-zinc-400" aria-live="polite">
        {quiet ? "Only priority alerts will get through." : "All notifications are allowed."}
      </p>
    </div>
  );
}
