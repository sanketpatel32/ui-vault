// UI Vault example · React DayPicker 10.0.1 (MIT) · 2026-12-28
// https://daypicker.dev/selections/single-mode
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

function nextBusinessDay(today: Date) {
  const next = new Date(today);
  do {
    next.setDate(next.getDate() + 1);
  } while (next.getDay() === 0 || next.getDay() === 6);
  return next;
}

export default function Appointment() {
  const [today] = useState(() => new Date());
  const [day, setDay] = useState(() => nextBusinessDay(today));
  const [month, setMonth] = useState(day);
  return (
    <div className="@container mx-auto w-full max-w-[304px] rounded-2xl border border-zinc-200 bg-white p-3 text-sm text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]">
      <h2 className="font-semibold">Book an appointment</h2>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Weekdays only</p>
      <DayPicker
        style={calendarStyle}
        className="mx-auto w-fit max-w-full [&_.rdp-caption_label]:text-[clamp(12px,7cqw,16px)]! [&_.rdp-nav]:z-10 [&_.rdp-day_button]:mx-auto"
        weekStartsOn={1}
        mode="single"
        required
        selected={day}
        onSelect={setDay}
        startMonth={today}
        month={month}
        onMonthChange={setMonth}
        disabled={[{ before: today }, { dayOfWeek: [0, 6] }]}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-2 dark:border-zinc-800">
        <p role="status" className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
          {dateLabel(day)}
        </p>
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white disabled:cursor-default disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
          onClick={() => {
            const next = nextBusinessDay(today);
            setDay(next);
            setMonth(next);
          }}
        >
          Next weekday
        </button>
      </div>
    </div>
  );
}
