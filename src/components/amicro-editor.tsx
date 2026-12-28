import { useState, type ComponentProps } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { usePrefersReducedMotion } from "@/showcase/reduced-motion";
import { AmicroStatus } from "./amicro-status";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ProjectDownload } from "./project-download";
import { CopyAction } from "./copy-action";

export function AmicroEditor({
  id,
  indicator,
}: {
  id: string;
  indicator: ComponentProps<typeof AmicroStatus>["indicator"];
}) {
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [loaderScale, setScale] = useState(100);
  const [label, setLabel] = useState("");
  const settings = { loaderScale, label };
  return (
    <section
      className="grid w-full min-w-0 max-w-sm gap-3 text-sm"
      onKeyDown={(e) => {
        if (e.key === "Escape") setPaused(true);
      }}
    >
      <div
        className="grid min-h-40 w-full min-w-0 place-items-center overflow-auto rounded-2xl border border-border bg-panel p-5"
        data-loader-stage=""
      >
        <AmicroStatus
          indicator={indicator}
          scale={loaderScale}
          label={label}
          paused={paused}
          skeleton={id === "amicro-skeleton"}
          wide={id === "amicro-wave-physics-loader"}
        />
      </div>
      <div className="grid min-w-0 gap-3 rounded-xl border border-border bg-panel p-3">
        <label className="grid min-w-0 gap-1.5 text-xs font-medium">
          Status text (optional)
          <Input
            maxLength={60}
            value={label}
            placeholder="Add a message…"
            className="min-w-0 text-base sm:text-sm"
            onChange={(event) => setLabel(event.target.value)}
          />
        </label>
        {reduced ? (
          <p className="text-xs text-muted-fg">
            Reduced motion is on. Only the status text is shown.
          </p>
        ) : (
          <>
            <label className="flex min-h-8 items-center gap-3 text-xs font-medium">
              Scale
              <input
                type="range"
                aria-label="Loader scale"
                aria-valuetext={loaderScale + "%"}
                className="min-w-0 flex-1 cursor-pointer accent-accent-solid"
                min={50}
                max={150}
                step={5}
                value={loaderScale}
                onChange={(e) => setScale(Number(e.target.value))}
              />
              <span className="w-9 text-right tabular-nums">{loaderScale}%</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="button" className="flex-1" onClick={() => setPaused(!paused)}>
                {paused ? <Play /> : <Pause />}
                {paused ? "Play" : "Pause"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPaused(false);
                  setScale(100);
                  setLabel("");
                }}
              >
                <RotateCcw />
                Reset
              </Button>
            </div>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <CopyAction
          key={JSON.stringify(settings)}
          text={async () => {
            const { projectFiles } = await import("@/lib/project-archive");
            const output = await projectFiles([id], "light", settings);
            return output["src/examples/" + id + ".tsx"];
          }}
          label="Copy TSX"
          showLabel
        />
        <ProjectDownload ids={[id]} settings={settings} compact />
      </div>
    </section>
  );
}
