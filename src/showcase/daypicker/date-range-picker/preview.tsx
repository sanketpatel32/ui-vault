// UI Vault example · React DayPicker 10.0.1 (MIT) · 2026-12-28
// https://daypicker.dev/selections/range-mode
"use client";
import { useState, type CSSProperties } from "react";
import { DayPicker, type DateRange } from "@daypicker/react";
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

function weekend(today: Date) {
  const from = new Date(today);
  from.setDate(from.getDate() + ((5 - from.getDay() + 7) % 7));
  const to = new Date(from);
  to.setDate(to.getDate() + 2);
  return { from, to };
}

// Count calendar dates rather than hours across daylight saving changes.
function dayNumber(day: Date) {
  return Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000;
}

export default function Stay() {
  const [today] = useState(() => new Date());
  const [range, setRange] = useState<DateRange | undefined>(() => weekend(today));
  const [month, setMonth] = useState(() => weekend(today).from);
  const nights = range?.from && range.to ? dayNumber(range.to) - dayNumber(range.from) : 0;
  return (
    <div className="@container mx-auto w-full max-w-[304px] rounded-2xl border border-zinc-200 bg-white p-3 text-sm text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Your stay</h2>
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white disabled:cursor-default disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
          onClick={() => {
            const next = weekend(today);
            setRange(next);
            setMonth(next.from);
          }}
        >
          Fri – Sun
        </button>
      </div>
      <DayPicker
        style={calendarStyle}
        className="mx-auto w-fit max-w-full [&_.rdp-caption_label]:text-[clamp(12px,7cqw,16px)]! [&_.rdp-nav]:z-10 [&_.rdp-day_button]:mx-auto"
        weekStartsOn={1}
        mode="range"
        min={1}
        resetOnSelect
        selected={range}
        onSelect={setRange}
        startMonth={today}
        month={month}
        onMonthChange={setMonth}
        disabled={{ before: today }}
        showOutsideDays
      />
      <div className="mt-2 border-t border-zinc-200 pt-2 dark:border-zinc-800">
        <p role="status" className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
          {range?.from
            ? dateLabel(range.from) +
              (range.to
                ? " – " +
                  dateLabel(range.to) +
                  " · " +
                  nights +
                  (nights === 1 ? " night" : " nights")
                : " · Choose check-out")
            : "Choose check-in"}
        </p>
      </div>
    </div>
  );
}
