// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/select
"use client";
import { useState } from "react";
import { Select } from "radix-ui";
const cities = ["London", "Mumbai", "Tokyo", "New York"];
export default function Preview() {
  const [city, setCity] = useState("Mumbai");
  const time = ["9:00 AM", "2:30 PM", "6:00 PM", "4:00 AM"][cities.indexOf(city)];
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Team sync · 14 January</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <output className="text-2xl font-semibold tracking-tight text-violet-700 dark:text-violet-300">
          {time}
        </output>
        <Select.Root
          value={city}
          onValueChange={(value) => {
            if (value) setCity(value);
          }}
        >
          <Select.Trigger
            className="flex items-center gap-3 cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 font-medium dark:border-white/20"
            aria-label="Time zone"
          >
            <Select.Value />
            <Select.Icon>⌄</Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content className="min-w-40 rounded-xl border border-zinc-200 bg-white p-1 text-sm text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-white">
              <Select.Viewport>
                {cities.map((name) => (
                  <Select.Item
                    key={name}
                    value={name}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800"
                  >
                    <Select.ItemText>{name}</Select.ItemText>
                    <Select.ItemIndicator>✓</Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </div>
    </div>
  );
}
