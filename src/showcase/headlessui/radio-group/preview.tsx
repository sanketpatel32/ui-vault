// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/radio-group
"use client";
import { useState } from "react";
import { RadioGroup, Radio } from "@headlessui/react";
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
      <RadioGroup
        aria-label="Delivery speed"
        value={speed}
        onChange={setSpeed}
        className="mt-3 grid gap-2"
      >
        {shipping.map(({ name, days, price }) => (
          <Radio
            key={name}
            value={name}
            className={
              "flex cursor-pointer items-center gap-3 rounded-xl border p-3 " +
              (speed === name
                ? "bg-teal-50 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200 border-current"
                : "border-zinc-200 dark:border-zinc-700")
            }
          >
            <span className="grid size-4 shrink-0 place-items-center rounded-full border border-current">
              {speed === name && <span className="size-2 rounded-full bg-current" />}
            </span>
            <span>
              <span className="block font-semibold">{name}</span>
              <span className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">{days}</span>
            </span>
            <span className="ml-auto font-medium">{price ? "$" + price : "Free"}</span>
          </Radio>
        ))}
      </RadioGroup>
      <div className="mt-4 flex justify-between">
        Order total{" "}
        <output className="font-semibold">
          ${99 + (shipping.find((row) => row.name === speed)?.price ?? 0)}
        </output>
      </div>
    </div>
  );
}
