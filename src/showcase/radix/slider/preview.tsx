// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/slider
"use client";
import { useState } from "react";
import { Slider } from "radix-ui";
const levels = [
  4, 8, 3, 10, 17, 13, 6, 21, 28, 18, 14, 10, 17, 23, 11, 6, 12, 19, 23, 30, 21, 15, 12, 8, 13, 19,
  24, 16, 9, 5, 9, 14, 17, 11, 7, 4,
];
export default function Preview() {
  const [volume, setVolume] = useState(64);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-baseline justify-between">
        <strong>Playback volume</strong>
        <output className="font-semibold tabular-nums text-violet-700 dark:text-violet-300">
          {volume}%
        </output>
      </div>
      <div aria-hidden className="my-4 flex h-16 items-center gap-[3px]">
        {levels.map((h, i) => (
          <span
            key={i}
            className={
              "grow rounded-full " +
              (i * 100 < volume * levels.length ? "bg-violet-500" : "bg-zinc-200 dark:bg-zinc-700")
            }
            style={{ height: h * 2 }}
          />
        ))}
      </div>
      <Slider.Root
        value={[volume]}
        onValueChange={([next]) => setVolume(next)}
        min={0}
        max={100}
        className="relative flex h-10 touch-none select-none items-center"
      >
        <Slider.Track className="relative h-2 w-full rounded-full bg-zinc-300 dark:bg-zinc-600">
          <Slider.Range className="absolute h-full rounded-full bg-violet-500" />
        </Slider.Track>
        <Slider.Thumb
          aria-label="Playback volume"
          aria-valuetext={volume + "%"}
          className="block size-5 cursor-grab rounded-full border border-zinc-300 bg-white shadow-md"
        />
      </Slider.Root>
      <div className="flex justify-between text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        <span>Silent</span>
        <span>Max</span>
      </div>
    </div>
  );
}
