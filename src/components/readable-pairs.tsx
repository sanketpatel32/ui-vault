import { readablePairs } from "@/lib/palette";
import { formatContrast, type Hex } from "@/lib/accent";

export function ReadablePairs({
  colors,
  goal,
  selected,
  choose,
}: {
  colors: Hex[];
  goal: number;
  selected: [Hex, Hex];
  choose: (background: Hex, foreground: Hex) => void;
}) {
  const pairs = readablePairs(colors, goal);
  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold" aria-live="polite">
          Readable pairs ({pairs.length})
        </h2>
        <span className="text-xs text-muted-fg">{goal}∶1 or higher</span>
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
              <span className="ml-auto font-semibold tabular-nums">{formatContrast(ratio)}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-fg">
          No two swatches meet this target. Pick a pair to see suggested adjustments.
        </p>
      )}
    </div>
  );
}
