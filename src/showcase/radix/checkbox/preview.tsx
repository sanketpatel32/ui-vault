// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/checkbox
"use client";
import { useState } from "react";
import { Checkbox } from "radix-ui";
const formats = [
  { name: "WebP", size: 84 },
  { name: "PNG", size: 230 },
  { name: "SVG", size: 16 },
];
export default function Preview() {
  const [picks, setPicks] = useState(["WebP", "SVG"]);
  const total = formats.reduce((sum, f) => (picks.includes(f.name) ? sum + f.size : sum), 0);
  return (
    <fieldset className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <legend className="sr-only">Export formats</legend>
      <div className="mb-2 flex justify-between gap-2">
        <strong>Export assets</strong>
        <output className="text-violet-700 dark:text-violet-300 font-semibold tabular-nums">
          {total} KB
        </output>
      </div>
      {formats.map(({ name, size }) => (
        <label
          key={name}
          className="flex min-h-12 cursor-pointer items-center gap-3 border-b last:border-0 border-zinc-200 dark:border-white/10"
        >
          <Checkbox.Root
            aria-label={name}
            checked={picks.includes(name)}
            onCheckedChange={(checked) =>
              setPicks((prev) =>
                checked === true ? [...prev, name] : prev.filter((n) => n !== name),
              )
            }
            className={
              "grid size-5 cursor-pointer place-items-center rounded-md text-sm text-white " +
              (picks.includes(name) ? "bg-violet-600" : "border border-zinc-400")
            }
          >
            <Checkbox.Indicator>✓</Checkbox.Indicator>
          </Checkbox.Root>
          <span className="font-medium">{name}</span>
          <span className="ml-auto text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            {size} KB
          </span>
        </label>
      ))}
    </fieldset>
  );
}
