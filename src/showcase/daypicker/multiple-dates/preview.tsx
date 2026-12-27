// UI Vault example · React DayPicker 10.0.1 (MIT) · 2026-12-28
// https://daypicker.dev/selections/multiple-mode
"use client";
import { useState, type CSSProperties } from "react";
import { DayPicker } from "@daypicker/react";
import "@daypicker/react/style.css";

const calendarStyle = {
  "--rdp-day-width": "min(14cqw, 38px)",
  "--rdp-day-height": "min(14cqw, 36px)",
  "--rdp-day_button-width": "min(13.6cqw, 36px)",
  "--rdp-day_button-height": "min(13.6cqw, 36px)",
  "--rdp-weekday-padding": "4px 0",
  "--rdp-accent-color": "light-dark(#0f766e, #5eead4)",
  "--rdp-accent-background-color": "light-dark(#ccfbf1, #134e4a)",
  "--rdp-range_start-color": "light-dark(#fff, #042f2e)",
  "--rdp-range_end-color": "light-dark(#fff, #042f2e)",
  "--rdp-today-color": "inherit",
  "--rdp-nav_button-width": "min(12cqw, 36px)",
} as CSSProperties;

const dateLabel = (day: Date) =>
  day.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function Sessions() {
  const [days, setDays] = useState<Date[]>(() => {
    const today = new Date();
    return [0, 2, 4].map(
      (offset) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset),
    );
  });
  const [month, setMonth] = useState(() => days[0]);
  const sorted = [...days].sort((a, b) => a.getTime() - b.getTime());
  const full = days.length >= 5;
  return (
    <div className="@container mx-auto w-full max-w-[304px] rounded-2xl border border-zinc-200 bg-white p-3 text-sm text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Sessions · {days.length} / 5</h2>
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white disabled:cursor-default disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
          disabled={!days.length}
          onClick={() => setDays([])}
        >
          Clear dates
        </button>
      </div>
      <DayPicker
        style={calendarStyle}
        className="mx-auto w-fit max-w-full [&_.rdp-caption_label]:text-[clamp(12px,7cqw,16px)]! [&_.rdp-nav]:z-10 [&_.rdp-day_button]:mx-auto"
        weekStartsOn={1}
        mode="multiple"
        max={5}
        selected={days}
        onSelect={(next) => setDays(next ?? [])}
        month={month}
        onMonthChange={setMonth}
        disabled={
          full
            ? (day: Date) => !days.some((d) => d.toDateString() === day.toDateString())
            : undefined
        }
      />
      <div className="mt-2 border-t border-zinc-200 pt-2 dark:border-zinc-800">
        <p role="status" className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
          {sorted.map(dateLabel).join(" · ") || "Choose up to five dates."}{" "}
          {full && <span className="block">Remove a date to pick another.</span>}
        </p>
        {sorted.length > 0 && (
          <button
            className="mt-1 cursor-pointer py-1 text-xs font-medium text-teal-700 underline underline-offset-4 dark:text-teal-300"
            type="button"
            onClick={() => setMonth(sorted[0])}
          >
            Go to first session
          </button>
        )}
      </div>
    </div>
  );
}
