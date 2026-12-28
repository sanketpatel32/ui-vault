"use client";

import { useState } from "react";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from "./index";

const colors = ["bg-amber-200", "bg-emerald-200", "bg-violet-200", "bg-sky-200", "bg-rose-200"];

type Settings = { labels: string[]; speed: number; direction: "left" | "right"; fade: boolean };

export function Ticker({ labels, speed, direction, fade }: Settings) {
  const [paused, setPaused] = useState(false);
  const items = labels.map((label, i) => (
    <MarqueeItem
      key={i}
      className={
        "whitespace-nowrap motion-reduce:max-w-[calc(100%-1rem)] motion-reduce:whitespace-normal motion-reduce:break-all rounded-xl px-5 py-4 text-lg font-semibold tracking-tight text-slate-950 " +
        colors[i % colors.length]
      }
    >
      {label}
    </MarqueeItem>
  ));
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <p className="sr-only">{labels.join(", ")}</p>
      <div
        className="hidden flex-wrap justify-center gap-y-3 motion-reduce:flex"
        aria-hidden="true"
      >
        {items}
      </div>
      <Marquee aria-hidden="true" className="motion-reduce:hidden">
        {fade && (
          <>
            <MarqueeFade className="pointer-events-none w-12" side="left" />
            <MarqueeFade className="pointer-events-none w-12" side="right" />
          </>
        )}
        <MarqueeContent speed={speed} direction={direction} play={!paused}>
          {items}
        </MarqueeContent>
      </Marquee>
      <button
        className="min-h-9 cursor-pointer justify-self-center rounded-lg border px-4 text-sm font-medium motion-reduce:hidden"
        type="button"
        onClick={() => setPaused(!paused)}
      >
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
