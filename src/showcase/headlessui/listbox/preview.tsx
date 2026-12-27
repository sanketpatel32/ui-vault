// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/listbox
"use client";
import { useState } from "react";
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from "@headlessui/react";
const colors: Record<string, string> = {
  Urgent: "#ef4444",
  High: "#f59e0b",
  Medium: "#0d9488",
  Low: "#64748b",
};
export default function Preview() {
  const [priority, setPriority] = useState("High");
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <strong>Issue priority</strong>
      <p className="mt-1 mb-4 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        Update the mobile navigation
      </p>
      <Listbox value={priority} onChange={setPriority}>
        <ListboxButton
          aria-label={"Priority: " + priority}
          className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 text-left"
        >
          <span className="size-3 rounded-full" style={{ background: colors[priority] }} />
          {priority}
          <span className="ml-auto" aria-hidden="true">
            ⌄
          </span>
        </ListboxButton>
        <ListboxOptions
          anchor="bottom"
          className="z-50 rounded-xl border border-zinc-200 bg-white p-1.5 text-sm text-zinc-950 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 [--anchor-gap:6px] max-h-48 w-[var(--button-width)]"
        >
          {Object.entries(colors).map(([name, color]) => (
            <ListboxOption
              key={name}
              value={name}
              className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left data-focus:bg-teal-50 data-focus:text-teal-900 dark:data-focus:bg-teal-400/15 dark:data-focus:text-teal-100"
            >
              <span
                className="mr-2 inline-block size-3 rounded-full"
                style={{ background: color }}
              />
              {name}
              {priority === name ? " ✓" : ""}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
    </div>
  );
}
