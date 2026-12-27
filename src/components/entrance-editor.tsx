import { useState, type ComponentType, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Blend,
  Download,
  Maximize2,
  Play,
  RotateCcw,
  ZoomIn,
} from "lucide-react";
import { usePrefersReducedMotion } from "@/showcase/reduced-motion";
import { entrances, entranceCode, type Entrance } from "@/lib/entrance";
import { downloadText } from "@/lib/download";
import { ProjectDownload } from "./project-download";
import { CopyAction } from "./copy-action";
import { Button } from "./ui/button";

const icons = {
  "fade-in": Blend,
  "fade-up": ArrowUp,
  "fade-down": ArrowDown,
  "slide-left": ArrowLeft,
  "slide-right": ArrowRight,
  "scale-in": Maximize2,
  "zoom-in": ZoomIn,
};
type Props = {
  slug: Entrance;
  effect: ComponentType<{ children: ReactNode; duration?: number; delay?: number }>;
};

export function EntranceEditor({ slug, effect: Effect }: Props) {
  const [duration, setDuration] = useState(entrances[slug].ms);
  const [delay, setDelay] = useState(0);
  const [pass, setPass] = useState(0);
  const reduced = usePrefersReducedMotion();
  const { css, jsx, title } = entranceCode(slug, duration, delay);
  const Icon = icons[slug];
  const tile = (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-panel p-4 pr-7 shadow-sm">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
        <Icon size={24} />
      </span>
      <div>
        <p className="text-base font-semibold tracking-tight">{title}</p>
        <p className="mt-0.5 text-xs tabular-nums text-muted-fg">
          {duration} ms · {delay} ms delay
        </p>
      </div>
    </div>
  );
  return (
    <div
      className="w-full min-w-0 max-w-sm space-y-3 text-sm"
      onKeyDown={(e) => {
        if (e.key === "Escape") setPass(0);
      }}
    >
      <div className="grid min-h-[7.5rem] place-items-center overflow-hidden">
        {pass && !reduced ? (
          <Effect key={pass} duration={duration / 1000} delay={delay / 1000}>
            {tile}
          </Effect>
        ) : (
          tile
        )}
      </div>
      <div className="space-y-2 rounded-xl border border-border bg-panel p-3">
        {(
          [
            ["Duration", duration, 100, 2000, setDuration],
            ["Delay", delay, 0, 1000, setDelay],
          ] as const
        ).map(([label, value, min, max, change]) => (
          <label key={label} className="flex min-h-9 flex-wrap items-center gap-2 text-[.8125rem]">
            <span className="w-16">{label}</span>
            <input
              type="range"
              className="h-8 min-w-14 flex-1 basis-14 cursor-pointer accent-accent-solid"
              aria-label={label}
              aria-valuetext={value + " milliseconds"}
              value={value}
              min={min}
              max={max}
              step={50}
              onChange={(e) => {
                change(e.target.valueAsNumber);
                setPass(0);
              }}
            />
            <span className="w-16 text-right tabular-nums text-muted-fg">{value} ms</span>
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          {reduced ? (
            <p className="flex-1 text-xs text-muted-fg">
              Reduced motion is on. Showing the final state.
            </p>
          ) : (
            <Button className="flex-1" onClick={() => setPass((value) => value + 1)} type="button">
              <Play />
              Replay
            </Button>
          )}
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              setDuration(entrances[slug].ms);
              setDelay(0);
              setPass(0);
            }}
          >
            <RotateCcw />
            Reset
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <CopyAction text={jsx} key={jsx} label="Copy JSX" showLabel />
        <CopyAction text={css} key={css} label="Copy CSS" showLabel />
        <button
          type="button"
          className="vault-icon"
          title="Download CSS"
          aria-label="Download CSS"
          onClick={() => downloadText(css, "enter-" + slug + ".css", "text/css")}
        >
          <Download size={16} />
        </button>
        <ProjectDownload ids={["amicro-" + slug]} settings={{ duration, delay }} compact />
      </div>
    </div>
  );
}
