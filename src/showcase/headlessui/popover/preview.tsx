// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/popover
"use client";
import { useState } from "react";
import { Popover, PopoverButton, PopoverPanel, CloseButton } from "@headlessui/react";
const colors: Record<string, string> = {
  Ocean: "#0284c7",
  Pine: "#0d9488",
  Iris: "#8b5cf6",
  Rose: "#e11d48",
};
export default function Preview() {
  const [color, setColor] = useState("Ocean");
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Thursday · 10 AM</p>
          <p className="mt-1 font-semibold">Design critique</p>
        </div>
        <Popover>
          <PopoverButton className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 font-medium">
            <span className="size-3 rounded-full" style={{ background: colors[color] }} />
            {color}
          </PopoverButton>
          <PopoverPanel
            anchor="bottom end"
            className="z-50 rounded-xl border border-zinc-200 bg-white p-1.5 text-sm text-zinc-950 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 [--anchor-gap:6px] w-40"
          >
            {Object.entries(colors).map(([key, value]) => (
              <CloseButton
                key={key}
                onClick={() => setColor(key)}
                className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left data-focus:bg-teal-50 data-focus:text-teal-900 dark:data-focus:bg-teal-400/15 dark:data-focus:text-teal-100"
              >
                <span
                  aria-hidden
                  className="mr-2 inline-block size-3 rounded-full"
                  style={{ background: value }}
                />
                {key}
                {color === key ? " ✓" : ""}
              </CloseButton>
            ))}
          </PopoverPanel>
        </Popover>
      </div>
    </div>
  );
}
