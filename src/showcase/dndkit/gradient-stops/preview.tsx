// UI Vault example · @dnd-kit/core 6.3.1 and @dnd-kit/sortable 10.0.0 (MIT) · 2026-12-28
// https://dndkit.com/legacy/presets/sortable/overview/
"use client";
import { useState } from "react";
import { ReorderList } from "../reorder-list";

const initial = ["#142b49", "#196991", "#49c4b4", "#fce7ad"].map((color, index) => ({
  id: "stop-" + index,
  label: "Color " + (index + 1),
  color,
}));

export default function GradientStops() {
  const [stops, setStops] = useState(initial);
  const [angle, setAngle] = useState(110);
  const [copied, setCopied] = useState("");
  const gradient =
    "linear-gradient(" + angle + "deg, " + stops.map((stop) => stop.color).join(", ") + ")";
  const css = "background: " + gradient + ";";
  return (
    <section
      className="w-full min-w-0 max-w-md space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
      onChange={() => setCopied("")}
    >
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="text-base font-semibold">Gradient stops</h2>
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-lg px-2 text-xs font-semibold text-teal-800 dark:text-teal-300"
          onClick={() => {
            setStops(initial);
            setAngle(110);
            setCopied("");
          }}
        >
          Reset
        </button>
      </div>
      <div
        role="img"
        aria-label={gradient}
        className="h-20 rounded-xl"
        style={{ background: gradient }}
      />
      <label className="flex min-h-10 items-center gap-3">
        Angle
        <input
          type="range"
          className="h-10 min-w-0 flex-1 cursor-pointer accent-teal-600"
          min={0}
          max={360}
          value={angle}
          aria-valuetext={angle + " degrees"}
          onChange={(e) => setAngle(e.target.valueAsNumber)}
        />
        <span className="w-10 text-right tabular-nums">{angle}°</span>
      </label>
      <ReorderList
        items={stops}
        onOrder={(next) => {
          setStops(next);
          setCopied("");
        }}
      >
        {(stop) => (
          <label className="flex min-h-11 cursor-pointer flex-wrap items-center gap-1.5">
            <input
              type="color"
              className="h-9 w-10 cursor-pointer rounded border-0 bg-transparent"
              value={stop.color}
              aria-label={stop.label}
              onChange={(e) =>
                setStops(stops.map((s) => (s.id === stop.id ? { ...s, color: e.target.value } : s)))
              }
            />
            <span className="font-mono text-xs uppercase">{stop.color}</span>
          </label>
        )}
      </ReorderList>
      <code className="block select-all rounded-xl bg-zinc-100 p-3 text-xs [overflow-wrap:anywhere] dark:bg-zinc-800">
        {css}
      </code>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-lg bg-teal-700 px-4 py-2 font-medium text-white disabled:cursor-default disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(css);
              setCopied(css);
            } catch {
              setCopied("blocked");
            }
          }}
        >
          Copy CSS
        </button>
        <span role="status" className="text-xs">
          {copied === css
            ? "Copied"
            : copied === "blocked"
              ? "Select the CSS above to copy it."
              : ""}
        </span>
      </div>
    </section>
  );
}
