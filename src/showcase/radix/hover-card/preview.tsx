// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/hover-card
"use client";

import { HoverCard } from "radix-ui";

export default function Preview() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Latest contribution</p>
      <strong className="block py-2">Updated the color system</strong>
      <HoverCard.Root openDelay={200} closeDelay={120}>
        <HoverCard.Trigger asChild>
          <a
            href="#profile"
            className="inline-flex items-center gap-2 font-medium text-violet-700 dark:text-violet-300"
          >
            <span className="grid size-8 place-items-center rounded-full bg-violet-50 dark:bg-violet-400/15 text-xs">
              JR
            </span>
            Jules Rivera
          </a>
        </HoverCard.Trigger>
        <HoverCard.Portal>
          <HoverCard.Content
            sideOffset={6}
            className="max-w-[min(16rem,90vw)] rounded-xl bg-zinc-800 p-3 text-sm text-white shadow-xl"
          >
            Product designer working on color, contrast and typography.
          </HoverCard.Content>
        </HoverCard.Portal>
      </HoverCard.Root>
      <p
        id="profile"
        tabIndex={-1}
        className="mt-3 hidden target:block text-xs leading-5 text-zinc-600 dark:text-zinc-400"
      >
        Product designer working on color, contrast and typography.
      </p>
    </div>
  );
}
