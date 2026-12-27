// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/toggle-group
"use client";
import { useState } from "react";
import { ToggleGroup } from "radix-ui";

export default function Preview() {
  const [days, setDays] = useState(["Mon", "Wed", "Fri"]);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <strong>Repeat reminder</strong>
      <ToggleGroup.Root
        type="multiple"
        value={days}
        onValueChange={setDays}
        aria-label="Reminder days"
        className="my-4 grid grid-cols-7 gap-1"
      >
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <ToggleGroup.Item
            key={day}
            value={day}
            aria-label={day}
            className={
              "h-10 min-w-0 cursor-pointer rounded-lg text-xs font-semibold " +
              (days.includes(day) ? "bg-violet-600 text-white" : "bg-zinc-100 dark:bg-zinc-800")
            }
          >
            {day[0]}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
      <output className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        {days.length === 7
          ? "Every day"
          : days.length === 0
            ? "No repeat"
            : days.length + " days a week"}{" "}
        · 8:30 AM
      </output>
    </div>
  );
}
