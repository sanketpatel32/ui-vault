// UI Vault example · React DayPicker 10.0.1 (MIT) · 2026-12-28
// https://daypicker.dev/guides/input-fields
"use client";
import { useState, type CSSProperties, useId } from "react";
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

function formatDate(day: Date) {
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseDate(text: string) {
  if (!/^(19|20)\d\d-\d\d-\d\d$/.test(text)) return;
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return formatDate(date) === text ? date : undefined;
}

export default function DateField() {
  const [month, setMonth] = useState(() => new Date());
  const [text, setText] = useState(() => formatDate(month));
  const [touched, setTouched] = useState(false);
  const hint = useId();
  const selected = parseDate(text);
  const invalid = !!text && !selected && (touched || text.length === 10);
  return (
    <div className="@container mx-auto w-full max-w-[304px] rounded-2xl border border-zinc-200 bg-white p-3 text-sm text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]">
      <label className="block text-xs font-medium">
        Event date
        <input
          className="mt-1 block h-10 w-full rounded-lg border border-zinc-300 bg-transparent px-3 text-base tabular-nums dark:border-zinc-600"
          type="text"
          autoComplete="off"
          value={text}
          aria-invalid={invalid}
          aria-describedby={hint}
          placeholder="YYYY-MM-DD"
          onBlur={() => setTouched(true)}
          onChange={(e) => {
            setTouched(false);
            setText(e.target.value);
            const date = parseDate(e.target.value);
            if (date) setMonth(date);
          }}
        />
      </label>
      <div id={hint} className="mt-1">
        <p role="status" className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
          {invalid
            ? "Enter a valid date from 1900 to 2099 (YYYY-MM-DD)."
            : selected
              ? dateLabel(selected)
              : "YYYY-MM-DD · 1900 to 2099"}
        </p>
      </div>
      <DayPicker
        style={calendarStyle}
        className="mx-auto w-fit max-w-full [&_.rdp-caption_label]:text-[clamp(12px,7cqw,16px)]! [&_.rdp-nav]:z-10 [&_.rdp-day_button]:mx-auto"
        weekStartsOn={1}
        mode="single"
        selected={selected}
        onSelect={(date) => setText(date ? formatDate(date) : "")}
        month={month}
        onMonthChange={setMonth}
        startMonth={new Date(1900, 0)}
        endMonth={new Date(2099, 11)}
      />
    </div>
  );
}
