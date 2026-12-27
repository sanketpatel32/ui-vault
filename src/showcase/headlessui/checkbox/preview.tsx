// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/checkbox
"use client";
import { useState } from "react";
import { Checkbox, Field, Label } from "@headlessui/react";
const formats: [string, number][] = [
  ["SVG", 22],
  ["PNG", 140],
  ["WebP", 62],
];
export default function Preview() {
  const [chosen, setChosen] = useState(["SVG", "WebP"]);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between">
        <strong>Export assets</strong>
        <output className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
          {formats.reduce((total, [key, n]) => total + (chosen.includes(key) ? n : 0), 0)} KB
        </output>
      </div>
      {formats.map(([key, n]) => (
        <Field key={key} className="mt-3 flex items-center gap-3">
          <Checkbox
            checked={chosen.includes(key)}
            onChange={(on) => setChosen(on ? [...chosen, key] : chosen.filter((x) => x !== key))}
            className="grid size-5 cursor-pointer place-items-center rounded-md border border-zinc-400 text-xs font-bold text-white data-checked:border-teal-700 data-checked:bg-teal-700"
          >
            {chosen.includes(key) ? "✓" : ""}
          </Checkbox>
          <Label className="flex-1 cursor-pointer font-medium">{key}</Label>
          <span className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">{n} KB</span>
        </Field>
      ))}
    </div>
  );
}
