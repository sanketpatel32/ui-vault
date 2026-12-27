// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/disclosure
"use client";

import { Disclosure, DisclosureButton, DisclosurePanel } from "@headlessui/react";
const rows = [
  ["Studio plan", "$100.00"],
  ["Welcome discount", "−$10.00"],
  ["Tax (8%)", "$7.20"],
];
export default function Preview() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Disclosure defaultOpen>
        {({ open }) => (
          <>
            <DisclosureButton className="flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 font-semibold">
              Invoice total <span className="ml-auto">$97.20</span>
              <span aria-hidden className="text-xl font-normal">
                {open ? "−" : "+"}
              </span>
            </DisclosureButton>
            <DisclosurePanel className="mt-3 space-y-2 border-t border-zinc-200 dark:border-zinc-700 pt-3">
              <dl className="space-y-3">
                {rows.map(([name, amount]) => (
                  <div key={name} className="flex justify-between text-zinc-600 dark:text-zinc-300">
                    <dt>{name}</dt>
                    <dd className="tabular-nums">{amount}</dd>
                  </div>
                ))}
              </dl>
            </DisclosurePanel>
          </>
        )}
      </Disclosure>
    </div>
  );
}
