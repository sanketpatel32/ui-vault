import { useId, useState, type ComponentType } from "react";
import type { SpinnerProps } from "loading-dev";
import { RotateCcw, Pause, Play } from "lucide-react";
import { CopyAction } from "./copy-action";

export function SpinnerEditor({
  spinner: Spinner,
  duration: initial,
  name,
}: {
  spinner: ComponentType<SpinnerProps>;
  duration: number;
  name: string;
}) {
  const [size, setSize] = useState(56);
  const [duration, setDuration] = useState(initial);
  const [color, setColor] = useState("");
  const [paused, setPaused] = useState(false);
  const field = useId();
  function reset() {
    setSize(56);
    setDuration(initial);
    setPaused(false);
    setColor("");
  }
  const jsx = [
    "import { " + name + ' } from "loading-dev";',
    "",
    "export function LoadingIndicator() {",
    "  return (",
    '    <span role="status" aria-label="Loading">',
    "      <" +
      name +
      " size={" +
      size +
      "} duration={" +
      duration +
      "}" +
      (color ? ' color="' + color + '"' : "") +
      " />",
    "    </span>",
    "  );",
    "}",
  ].join("\n");
  return (
    <div className="w-full max-w-[22rem] space-y-4 text-[.8125rem]">
      <div className="relative grid h-24 place-items-center">
        <Spinner
          size={size}
          duration={duration}
          color={color || "currentColor"}
          playState={paused ? "paused" : "running"}
        />
        <button
          type="button"
          aria-label={paused ? "Play spinner" : "Pause spinner"}
          title={paused ? "Play spinner" : "Pause spinner"}
          onClick={() => setPaused((value) => !value)}
          className="vault-icon absolute right-0 top-0 motion-reduce:hidden"
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
      <div className="space-y-1 rounded-xl border border-border bg-panel p-3">
        <label htmlFor={field + "-size"} className="flex min-h-9 items-center gap-2">
          <span className="w-[4.2rem]">Size</span>
          <input
            type="range"
            className="min-w-0 flex-1 cursor-pointer accent-accent-solid"
            min="12"
            max="96"
            step="2"
            id={field + "-size"}
            value={size}
            aria-valuetext={size + " pixels"}
            onChange={(e) => setSize(e.target.valueAsNumber)}
          />
          <span className="w-[4rem] text-right tabular-nums text-muted-fg">{size} px</span>
        </label>
        <label htmlFor={field + "-duration"} className="flex min-h-9 items-center gap-2">
          <span className="w-[4.2rem]">Duration</span>
          <input
            type="range"
            className="min-w-0 flex-1 cursor-pointer accent-accent-solid"
            min="300"
            max="4000"
            step="50"
            id={field + "-duration"}
            value={duration}
            aria-valuetext={duration + " milliseconds"}
            onChange={(e) => setDuration(e.target.valueAsNumber)}
          />
          <span className="w-[4rem] text-right tabular-nums text-muted-fg">{duration} ms</span>
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              aria-label="Spinner color"
              type="color"
              className="size-7 cursor-pointer rounded-md border border-border bg-bg p-0.5"
              value={color || "#64748b"}
              onChange={(e) => setColor(e.target.value)}
            />
            <span className="text-xs text-muted-fg">{color || "Inherit"}</span>
          </label>
          <div className="flex items-center gap-1">
            <button
              className="vault-icon"
              type="button"
              aria-label="Reset spinner"
              title="Reset spinner"
              onClick={reset}
            >
              <RotateCcw size={15} />
            </button>
            <CopyAction text={jsx} key={jsx} showLabel label="Copy JSX" />
          </div>
        </div>
      </div>
    </div>
  );
}
