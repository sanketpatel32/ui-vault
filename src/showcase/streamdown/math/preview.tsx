// UI Vault example · Streamdown 2.8.4 (Apache-2.0) · 2026-12-28
// https://streamdown.ai/docs/plugins/math
// Tailwind 4: add @source "../node_modules/streamdown/dist/*.js"; to src/styles.css.
// Add @source "../node_modules/@streamdown/math/dist/*.js"; as well.
"use client";
import { useState } from "react";
import { Streamdown } from "streamdown";
import { math } from "@streamdown/math";
import "katex/dist/katex.min.css";

export default function LiveFormula() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const scale = 100 / Math.max(a, b);
  const left = 130 - (b * scale) / 2;
  const length = Number(Math.hypot(a, b).toFixed(2));
  const equation =
    "$$\nc = \\sqrt{" +
    a +
    "^2+" +
    b +
    "^2} " +
    (Number.isInteger(length) ? "=" : "\\approx") +
    " " +
    length +
    "\n$$";
  return (
    <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-700">
        <h2 className="font-semibold">Right triangle</h2>
        <span className="text-xs tabular-nums" role="status">
          Hypotenuse · {length}
        </span>
      </header>
      <div className="p-4">
        <svg viewBox="0 0 260 126" className="mx-auto h-28 max-w-full" aria-hidden="true">
          <path
            d={"M" + left + " 114 V" + (114 - a * scale) + " L" + (left + b * scale) + " 114 Z"}
            fill="#14b8a622"
            stroke="#14b8a6"
            strokeWidth="2"
          />
          <path d={"M" + left + " 110h4v4"} stroke="currentColor" fill="none" />
        </svg>
        <div className="min-w-0 overflow-auto py-1">
          <Streamdown mode="static" plugins={{ math }}>
            {equation}
          </Streamdown>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[a, b].map((value, i) => (
            <label className="grid min-w-0 gap-2 text-xs font-medium" key={i}>
              Side {i ? "b" : "a"} · {value}
              <input
                type="range"
                min={1}
                max={9}
                value={value}
                className="w-full cursor-pointer accent-teal-600"
                onChange={(e) => (i ? setB : setA)(Number(e.target.value))}
              />
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
