// UI Vault example · Base UI 1.7.0 (MIT) · 2026-12-28
// https://base-ui.com/react/components/number-field
"use client";
import { useState } from "react";
import { NumberField } from "@base-ui/react/number-field";

export default function Preview() {
  const [seats, setSeats] = useState<number | null>(5);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <strong>Team seats</strong>
      <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">$12 per seat per month</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <NumberField.Root value={seats} onValueChange={setSeats} min={1} max={50}>
          <NumberField.Group className="flex items-center">
            <NumberField.Decrement
              aria-label="Remove seat"
              className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 font-medium dark:border-white/20"
            >
              −
            </NumberField.Decrement>
            <NumberField.Input
              aria-label="Seats"
              className="w-14 text-center text-lg font-semibold"
            />
            <NumberField.Increment
              aria-label="Add seat"
              className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 font-medium dark:border-white/20"
            >
              +
            </NumberField.Increment>
          </NumberField.Group>
        </NumberField.Root>
        <output className="text-2xl font-semibold text-blue-700 dark:text-blue-300">
          {seats === null ? "—" : "$" + seats * 12}
        </output>
      </div>
    </div>
  );
}
