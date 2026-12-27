// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/collapsible
"use client";

import { Collapsible } from "radix-ui";

export default function Preview() {
  return (
    <Collapsible.Root
      defaultOpen
      className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <Collapsible.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-2 text-left">
        <strong>Order summary</strong>
        <span className="ml-auto font-semibold">$88.56</span>
        <span
          className="group-aria-expanded:rotate-180 text-violet-700 dark:text-violet-300"
          aria-hidden
        >
          ⌄
        </span>
      </Collapsible.Trigger>
      <Collapsible.Content>
        <dl className="mt-4 space-y-3 border-t pt-4 border-zinc-200 dark:border-white/10 text-xs leading-5 text-zinc-600 dark:text-zinc-400 tabular-nums">
          {[
            ["Team plan", "$96.00"],
            ["Referral credit", "−$14.00"],
            ["Tax", "$6.56"],
          ].map(([item, amount]) => (
            <div key={item} className="flex justify-between">
              <dt>{item}</dt>
              <dd>{amount}</dd>
            </div>
          ))}
        </dl>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
