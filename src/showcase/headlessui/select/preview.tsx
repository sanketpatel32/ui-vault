// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/select
"use client";
import { useState } from "react";
import { Field, Label, Select } from "@headlessui/react";
const zones = [
  ["New York", "America/New_York"],
  ["London", "Europe/London"],
  ["Mumbai", "Asia/Kolkata"],
  ["Tokyo", "Asia/Tokyo"],
];
export default function Preview() {
  const [zone, setZone] = useState("Asia/Kolkata");
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Field>
        <Label className="mb-2 block font-medium">Time zone</Label>
        <Select
          className="w-full min-w-0 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base focus:outline-2 focus:outline-teal-600 sm:text-sm dark:border-zinc-600"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
        >
          {zones.map(([label, value]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-lg p-3 bg-teal-50 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200">
        <span>Client call</span>
        <output className="font-semibold">
          {new Intl.DateTimeFormat("en-US", {
            timeZone: zone,
            hour: "numeric",
            minute: "2-digit",
          }).format(new Date("2026-12-15T12:00:00Z"))}
        </output>
      </div>
      <p className="mt-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        December 15 · 12 PM UTC
      </p>
    </div>
  );
}
