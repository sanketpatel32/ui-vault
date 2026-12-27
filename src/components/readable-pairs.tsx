import { useState } from "react";
import { readablePairs } from "@/lib/palette";
import type { Hex } from "@/lib/accent";
import { Select } from "./ui/input";

export function ReadablePairs({
  colors,
  selected,
  choose,
}: {
  colors: Hex[];
  selected: [Hex, Hex];
  choose: (background: Hex, foreground: Hex) => void;
}) {
  const [goal, setGoal] = useState(4.5);
  const pairs = readablePairs(colors, goal);
  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold" role="status">
          Readable pairs ({pairs.length})
        </h2>
        <Select
          aria-label="Contrast threshold"
          className="min-w-0 max-w-full bg-bg text-xs"
          value={goal}
          onChange={(e) => setGoal(Number(e.target.value))}
        >
          <option value="4.5">AA normal · 4.5∶1</option>
          <option value="7">AAA normal · 7∶1</option>
          <option value="3">AA large · 3∶1</option>
        </Select>
      </div>
      {pairs.length ? (
        <div
          className="grid max-h-60 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-2 overflow-y-auto overscroll-contain"
          key={goal}
        >
          {pairs.map(({ bg, fg, ratio }) => (
            <button
              type="button"
              key={bg + fg}
              aria-pressed={selected[0] === bg && selected[1] === fg}
              aria-label={"Use " + fg + " text on " + bg + " background"}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-bg p-2 text-left text-xs focus-visible:-outline-offset-2 aria-pressed:border-accent-text aria-pressed:bg-accent-soft"
              onClick={() => choose(bg, fg)}
            >
              <span
                aria-hidden
                className="grid size-12 shrink-0 place-items-center rounded-lg text-lg font-semibold ring-1 ring-border"
                style={{ color: fg, backgroundColor: bg }}
              >
                Aa
              </span>
              <span className="grid gap-1 font-mono text-muted-fg">
                <span>{bg}</span>
                <span>{fg}</span>
              </span>
              <span className="ml-auto font-semibold tabular-nums">
                {(Math.floor(ratio * 100) / 100).toFixed(2)}∶1
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-fg">
          No two swatches meet this target. Use Auto text to pair a swatch with black or white.
        </p>
      )}
    </div>
  );
}
