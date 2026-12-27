// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/radio-group
"use client";
import { useState } from "react";
import { RadioGroup } from "radix-ui";
const shipping = [
  { name: "Standard", days: "3–5 days", price: 0 },
  { name: "Express", days: "1–2 days", price: 8 },
  { name: "Overnight", days: "Tomorrow", price: 16 },
];
export default function Preview() {
  const [speed, setSpeed] = useState("Express");
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <strong>Delivery speed</strong>
      <RadioGroup.Root
        aria-label="Delivery speed"
        value={speed}
        onValueChange={setSpeed}
        className="mt-3 grid gap-2"
      >
        {shipping.map(({ name, days, price }) => (
          <label
            key={name}
            className={
              "flex cursor-pointer items-center gap-3 rounded-xl border p-3 " +
              (speed === name
                ? "bg-violet-50 dark:bg-violet-400/15 text-violet-700 dark:text-violet-300 border-current"
                : "border-zinc-200 dark:border-white/10")
            }
          >
            <RadioGroup.Item
              value={name}
              aria-label={name}
              className="grid size-4 shrink-0 cursor-pointer place-items-center rounded-full border border-current"
            >
              <RadioGroup.Indicator className="size-2 rounded-full bg-current" />
            </RadioGroup.Item>
            <span>
              <span className="block font-semibold">{name}</span>
              <span className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">{days}</span>
            </span>
            <span className="ml-auto font-semibold">{price ? "$" + price : "Free"}</span>
          </label>
        ))}
      </RadioGroup.Root>
      <div className="mt-4 flex justify-between">
        Order total
        <output className="font-semibold">
          ${99 + (shipping.find((s) => s.name === speed)?.price ?? 0)}
        </output>
      </div>
    </div>
  );
}
