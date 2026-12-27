// UI Vault example · Base UI 1.7.0 (MIT) · 2026-12-28
// https://base-ui.com/react/components/toggle-group
"use client";
import { useState } from "react";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";

export default function Preview() {
  const [days, setDays] = useState(["Mon", "Wed", "Fri"]);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <strong>Repeat reminder</strong>
      <ToggleGroup
        multiple
        value={days}
        onValueChange={setDays}
        aria-label="Reminder days"
        className="my-4 grid grid-cols-7 gap-1"
      >
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <Toggle
            key={day}
            value={day}
            aria-label={day}
            className={
              "h-10 min-w-0 cursor-pointer rounded-lg text-xs font-semibold " +
              (days.includes(day) ? "bg-blue-600 text-white" : "bg-zinc-100 dark:bg-zinc-800")
            }
          >
            {day[0]}
          </Toggle>
        ))}
      </ToggleGroup>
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
