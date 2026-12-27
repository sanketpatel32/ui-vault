import { useEffect, useRef, useState, type ComponentType, type RefAttributes } from "react";
import { Download, Play } from "lucide-react";
import { usePrefersReducedMotion } from "@/showcase/reduced-motion";
import type { AnimatedIconHandle, AnimatedIconProps } from "@/showcase/itshover/_icons/types";
import { CopyAction } from "./copy-action";
import { downloadText } from "@/lib/download";

export function IconEditor({
  icon: Icon,
  slug,
}: {
  icon: ComponentType<AnimatedIconProps & RefAttributes<AnimatedIconHandle>>;
  slug: string;
}) {
  const [size, setSize] = useState(48);
  const [color, setColor] = useState("");
  const [art, setArt] = useState<string | null>();
  const [attempt, setAttempt] = useState(0);
  const reduced = usePrefersReducedMotion();
  const ref = useRef<AnimatedIconHandle>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => {
    const abort = new AbortController();
    fetch("itshover/" + slug + ".svg", { signal: abort.signal })
      .then(async (response) => {
        if (!response.ok) throw Error("Icon unavailable");
        const text = await response.text();
        if (!text.includes("<svg ") || !text.trimEnd().endsWith("</svg>"))
          throw Error("Invalid SVG");
        if (!abort.signal.aborted) setArt(text);
      })
      .catch(() => {
        if (!abort.signal.aborted) setArt(null);
      });
    return () => abort.abort();
  }, [slug, attempt]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const svg = art
    ?.replace('width="48"', 'width="' + size + '"')
    .replace('height="48"', 'height="' + size + '"')
    .replaceAll("currentColor", color || "currentColor");
  function play() {
    window.clearTimeout(timer.current);
    ref.current?.startAnimation();
    timer.current = window.setTimeout(() => ref.current?.stopAnimation(), 1200);
  }
  return (
    <div className="w-full max-w-[22rem] text-sm">
      <div className="grid h-32 place-items-center" aria-hidden="true">
        <span className="flex motion-reduce:pointer-events-none">
          <Icon key={String(reduced)} ref={ref} size={size} color={color || "currentColor"} />
        </span>
      </div>
      <div className="rounded-xl border border-border bg-panel p-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border pb-3">
          <label className="flex flex-1 items-center gap-2 text-xs font-medium">
            Size
            <input
              type="range"
              min="16"
              max="96"
              step="2"
              className="min-w-14 w-0 flex-1 accent-accent-solid"
              aria-label="Icon size"
              value={size}
              aria-valuetext={size + " pixels"}
              onChange={(e) => setSize(e.target.valueAsNumber)}
            />
            <span className="tabular-nums text-muted-fg">{size} px</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-fg">
            <input
              type="color"
              aria-label="Icon color"
              value={color || "#64748b"}
              className="size-7 cursor-pointer rounded-md border border-border bg-bg p-0.5"
              onChange={(e) => setColor(e.target.value)}
            />
            {color || "Inherit"}
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {!reduced && (
            <button type="button" className="vault-control" onClick={play}>
              <Play size={14} />
              Play
            </button>
          )}
          {svg ? (
            <>
              <CopyAction key={svg} label="Copy SVG" text={svg} showLabel />
              <button
                aria-label="Download SVG"
                title="Download SVG"
                className="vault-icon"
                type="button"
                onClick={() => downloadText(svg, slug + ".svg", "image/svg+xml")}
              >
                <Download size={16} />
              </button>
            </>
          ) : art === null ? (
            <button
              className="vault-control"
              type="button"
              onClick={() => {
                setArt(undefined);
                setAttempt((i) => i + 1);
              }}
            >
              Retry loading SVG
            </button>
          ) : (
            <span role="status" className="text-muted-fg">
              Loading SVG…
            </span>
          )}
        </div>
      </div>
      <p className="mt-2 text-center text-xs leading-relaxed text-muted-fg">
        Static SVG · Its Hover ·{" "}
        <a className="underline" href="itshover/LICENSE.txt" target="_blank" rel="noreferrer">
          Apache 2.0
        </a>
      </p>
    </div>
  );
}
