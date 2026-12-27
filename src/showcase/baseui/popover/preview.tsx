// UI Vault example · Base UI 1.7.0 (MIT) · 2026-12-28
// https://base-ui.com/react/components/popover
"use client";
import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
const colors = {
  Sky: "#0284c7",
  Mint: "#0d9488",
  Rose: "#e11d48",
  Grape: "#7c3aed",
  Amber: "#d97706",
};
export default function Preview() {
  const [color, setColor] = useState(colors.Grape);
  return (
    <Popover.Root>
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
        <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Tomorrow · 10:00–10:30</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="h-7 w-1.5 rounded-full" style={{ backgroundColor: color }} />
            <strong>Design review</strong>
          </div>
          <Popover.Trigger className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 font-medium dark:border-white/20">
            Label color
          </Popover.Trigger>
        </div>
      </div>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8}>
          <Popover.Popup className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
            <Popover.Title className="sr-only">Label color</Popover.Title>
            {Object.entries(colors).map(([name, hex]) => (
              <Popover.Close
                key={hex}
                aria-label={name}
                className="grid size-8 cursor-pointer place-items-center rounded-full font-bold text-white"
                style={{ backgroundColor: hex }}
                onClick={() => setColor(hex)}
              >
                {color === hex ? "✓" : ""}
              </Popover.Close>
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
