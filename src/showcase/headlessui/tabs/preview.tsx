// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/tabs
"use client";

import { TabGroup, TabList, Tab, TabPanels, TabPanel } from "@headlessui/react";
const periods = [
  { label: "7 days", values: [21, 47, 35, 64, 40, 68, 73] },
  { label: "30 days", values: [70, 96, 134, 101, 153, 142, 135, 159, 210, 225] },
  { label: "Year", values: [330, 430, 579, 462, 681, 534, 638, 940, 789, 904, 1130, 1302] },
];
export default function Preview() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <TabGroup>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong>New signups</strong>
          <TabList
            className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-white/5"
            aria-label="Reporting period"
          >
            {periods.map(({ label }) => (
              <Tab
                key={label}
                className="cursor-pointer rounded-md px-2 py-1 text-xs font-medium data-selected:bg-white data-selected:shadow-sm dark:data-selected:bg-zinc-700"
              >
                {label}
              </Tab>
            ))}
          </TabList>
        </div>
        <TabPanels>
          {periods.map(({ label, values }) => (
            <TabPanel key={label}>
              <div className="mt-4 text-2xl font-semibold tabular-nums">
                {values.reduce((sum, v) => sum + v, 0).toLocaleString("en-US")}
              </div>
              <div
                role="img"
                aria-label={"Signups by period: " + values.join(", ")}
                className="mt-4 flex h-20 items-end gap-1.5"
              >
                {values.map((v, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t bg-teal-600 last:bg-teal-400 dark:bg-teal-400 dark:last:bg-teal-200"
                    style={{ height: (v / Math.max(...values)) * 100 + "%" }}
                  />
                ))}
              </div>
            </TabPanel>
          ))}
        </TabPanels>
      </TabGroup>
    </div>
  );
}
