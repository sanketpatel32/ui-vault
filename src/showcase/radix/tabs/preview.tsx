// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/tabs
"use client";

import { Tabs } from "radix-ui";
const periods = [
  { range: "7 days", count: "2,846", points: [30, 48, 42, 68, 55, 75, 92] },
  { range: "30 days", count: "9,251", points: [48, 26, 58, 65, 71, 55, 80, 70, 94, 82] },
  { range: "Year", count: "82,437", points: [10, 30, 45, 28, 40, 58, 55, 64, 89, 77, 90, 100] },
];
export default function Preview() {
  return (
    <Tabs.Root
      defaultValue="7 days"
      className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <Tabs.List
        aria-label="Reporting period"
        className="flex border-b border-zinc-200 dark:border-zinc-700"
      >
        {periods.map(({ range }) => (
          <Tabs.Trigger
            key={range}
            value={range}
            className="flex-1 cursor-pointer border-b-2 border-transparent pb-2 text-xs font-semibold aria-selected:border-current text-violet-700 dark:text-violet-300"
          >
            {range}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {periods.map(({ range, count, points }) => (
        <Tabs.Content key={range} value={range}>
          <div className="pt-4">
            <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Unique visitors</p>
            <p className="text-3xl font-semibold tracking-tight">{count}</p>
            <div aria-hidden className="mt-4 flex h-20 items-end gap-1.5">
              {points.map((height, i) => (
                <div
                  key={i}
                  style={{ height: height + "%" }}
                  className={
                    "flex-1 rounded-t-md bg-violet-500 " +
                    (i === points.length - 1 ? "" : "opacity-55")
                  }
                />
              ))}
            </div>
          </div>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
