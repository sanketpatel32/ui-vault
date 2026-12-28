import { useState } from "react";
import { Ticker } from "./ticker";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { CopyAction } from "@/components/copy-action";
import { marqueeLabels, tickerCode } from "@/lib/marquee";

const sample = "Design systems, Icons, Typography, Motion, Layout, Color";

export default function Preview() {
  const [text, setText] = useState(sample);
  const [speed, setSpeed] = useState(50);
  const [direction, setDirection] = useState<"left" | "right">("left");
  const [fade, setFade] = useState(true);
  const labels = marqueeLabels(text);
  const issue = !labels.length
    ? "Add a label to preview the marquee."
    : labels.length > 24
      ? "Use up to 24 labels."
      : labels.some((l) => [...l].length > 32)
        ? "Keep each label to 32 characters or fewer."
        : "";
  const settings = { labels, speed, direction, fade };
  return (
    <section className="grid w-full min-w-0 max-w-2xl grid-cols-1 gap-5 text-xs">
      {issue ? (
        <p
          role="status"
          className="grid min-h-28 place-items-center text-center text-sm text-muted-fg"
        >
          {issue}
        </p>
      ) : (
        <Ticker {...settings} />
      )}
      <div className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-border bg-panel p-4">
        <label className="grid gap-1.5 font-medium">
          Labels, separated by commas or line breaks
          <textarea
            rows={2}
            maxLength={900}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Design, Develop, Test"
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm font-normal"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-36 flex-1 items-center gap-2 motion-reduce:hidden">
            Speed{" "}
            <input
              type="range"
              aria-label="Speed"
              className="h-8 min-w-0 flex-1 accent-accent-solid"
              min={10}
              max={120}
              step={5}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
            <span className="w-14 text-end tabular-nums">{speed} px/s</span>
          </label>
          <Select
            className="motion-reduce:hidden"
            aria-label="Direction"
            value={direction}
            onChange={(e) => setDirection(e.target.value === "right" ? "right" : "left")}
          >
            <option value="left">Left</option>
            <option value="right">Right</option>
          </Select>
          <label className="flex min-h-9 items-center gap-2 motion-reduce:hidden">
            <input
              className="size-4 accent-accent-solid"
              type="checkbox"
              checked={fade}
              onChange={(e) => setFade(e.target.checked)}
            />
            Fade edges
          </label>
          <span className="hidden motion-reduce:block">
            Reduced motion is on. Labels stay still.
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              setText(sample);
              setSpeed(50);
              setDirection("left");
              setFade(true);
            }}
          >
            Reset
          </Button>
          {!issue && <CopyAction showLabel text={tickerCode(settings)} label="Copy TSX" />}
        </div>
      </div>
    </section>
  );
}
