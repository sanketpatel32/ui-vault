// UI Vault example · Base UI 1.7.0 (MIT) · 2026-12-28
// https://base-ui.com/react/components/tabs
"use client";

import { Tabs } from "@base-ui/react/tabs";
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
          <Tabs.Tab
            key={range}
            value={range}
            className="flex-1 cursor-pointer border-b-2 border-transparent pb-2 text-xs font-semibold aria-selected:border-current text-blue-700 dark:text-blue-300"
          >
            {range}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {periods.map(({ range, count, points }) => (
        <Tabs.Panel key={range} value={range}>
          <div className="pt-4">
            <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Unique visitors</p>
            <p className="text-3xl font-semibold tracking-tight">{count}</p>
            <div aria-hidden className="mt-4 flex h-20 items-end gap-1.5">
              {points.map((height, i) => (
                <div
                  key={i}
                  style={{ height: height + "%" }}
                  className={
                    "flex-1 rounded-t-md bg-blue-500 " +
                    (i === points.length - 1 ? "" : "opacity-55")
                  }
                />
              ))}
            </div>
          </div>
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
