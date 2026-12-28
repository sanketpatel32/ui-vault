import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, Download, Play, RotateCcw, Square } from "lucide-react";
import { SPINNERS } from "loading-dev";
import { IndicatorPicker } from "@/components/indicator-picker";
import { GenerativeIndicator } from "@/components/generative-indicator";
import { CodeBlock } from "@/components/code-block";
import { ProjectButton } from "@/components/project-button";
import { downloadText } from "@/lib/download";
import type { simulation } from "@/components/amicro-simulation";
import { examplePackages, installLine } from "@/lib/project-packages";
import { loadingContent } from "@/lib/loading-export";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { CopyButton } from "@/components/copy-button";
import { sourceById } from "@/lib/registry";
import {
  controls,
  indicators,
  labSettings,
  runComparison,
  timeline,
  type Phase,
  type Timing,
} from "@/lib/loading-lab";

type Simulation = Awaited<ReturnType<typeof simulation>>;

function useSimulation(id: string | undefined) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<Simulation | { id: string; failed: true }>();
  useEffect(() => {
    if (!id) return;
    let active = true;
    void import("@/components/amicro-simulation")
      .then(({ simulation }) => simulation(id))
      .then(
        (data) => {
          if (active) setResult(data);
        },
        () => {
          if (active) setResult({ id, failed: true });
        },
      );
    return () => {
      active = false;
    };
  }, [id, attempt]);
  return {
    result: id === result?.id ? result : undefined,
    retry: () => {
      setResult(undefined);
      retry(attempt + 1);
    },
  };
}

function Indicator({ id, paused }: { id: string; paused: boolean }) {
  if (id.startsWith("loadingdev-")) {
    const Spinner = SPINNERS[id.slice("loadingdev-".length) as keyof typeof SPINNERS];
    return <Spinner size={48} playState={paused ? "paused" : "running"} />;
  }
  return <GenerativeIndicator id={id} paused={paused} />;
}

function Preview({
  title,
  id,
  stage,
  view,
}: {
  title: string;
  view?: ReactNode;
  id: string;
  stage: "idle" | Phase;
}) {
  return (
    <div className="min-w-0 text-center">
      <h2 className="text-sm font-medium">{title}</h2>
      <div
        aria-hidden="true"
        className="preview-dots my-3 grid h-36 grid-cols-1 place-items-center overflow-hidden rounded-xl border border-border bg-bg px-2 font-medium text-accent-text [overflow-wrap:anywhere]"
      >
        {stage === "done" ? (
          <Check size={32} />
        ) : stage === "waiting" ? null : (
          <>
            <div className="grid w-full min-w-0 grid-cols-1 place-items-center motion-reduce:hidden">
              {view ? (
                stage === "idle" ? (
                  <img
                    alt=""
                    className="h-32 w-full max-w-60 rounded-lg object-contain invert dark:invert-0"
                    src={import.meta.env.BASE_URL + "covers/" + id + ".webp"}
                  />
                ) : (
                  view
                )
              ) : (
                <Indicator
                  key={stage === "idle" ? "idle" : "run"}
                  id={id}
                  paused={stage === "idle"}
                />
              )}
            </div>
            <span className="hidden text-sm motion-reduce:block">Loading…</span>
          </>
        )}
      </div>
      <p className="text-xs text-muted-fg">
        {
          {
            idle: "Preview",
            waiting: "Waiting",
            visible: "Loading",
            holding: "Keeping visible",
            done: "Complete",
          }[stage]
        }
      </p>
    </div>
  );
}

function Comparison({ id, timing, view }: { id: string; timing: Timing; view?: ReactNode }) {
  const [phase, setPhase] = useState<Phase | "idle">("idle");
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  const running = phase !== "idle" && phase !== "done";
  function toggle() {
    if (running) {
      cancel.current?.();
      setPhase("idle");
    } else cancel.current = runComparison(timing, setPhase);
  }
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <Preview
          title="Immediate"
          view={view}
          id={id}
          stage={phase === "waiting" ? "visible" : phase === "holding" ? "done" : phase}
        />
        <Preview title="With delay" view={view} id={id} stage={phase} />
      </div>
      <div className="mt-5 flex justify-center">
        <Button size="md" onClick={toggle} className="w-full scroll-mt-24 sm:w-52">
          {running ? (
            <>
              <Square />
              Cancel
            </>
          ) : (
            <>
              <Play />
              {phase === "done" ? "Run again" : "Run comparison"}
            </>
          )}
        </Button>
      </div>
      <div role="status" className="sr-only">
        {phase === "idle"
          ? "Ready"
          : phase === "done"
            ? "Comparison complete"
            : phase === "holding"
              ? "Response received. Waiting for the minimum visible time."
              : "Simulating request"}
      </div>
    </>
  );
}

function Timeline({ timing }: { timing: Timing }) {
  const { visible, end, extra } = timeline(timing);
  const { request, delay } = timing;
  const percent = (ms: number) => (100 * ms) / end + "%";
  return (
    <section className="space-y-4 border-t border-border pt-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Time on screen</h2>
        <span className="text-xs text-muted-fg">Response at {request} ms</span>
      </div>
      {(
        [
          ["Immediate", request, 0, 0],
          ["With delay", visible, delay, extra],
        ] as const
      ).map(([name, time, start, hold], i) => (
        <div key={name}>
          <div className="mb-1.5 flex justify-between gap-2 text-[.8125rem]">
            <span>{name}</span>
            <span className="tabular-nums">{time ? time + " ms" : "Skipped"}</span>
          </div>
          <div aria-hidden="true" className="flex h-2 overflow-hidden rounded bg-muted">
            {time > 0 && (
              <div
                className={i === 1 ? "bg-accent-solid" : "bg-muted-fg"}
                style={{
                  marginLeft: percent(start),
                  width: percent(time - hold),
                }}
              />
            )}
            {hold > 0 && (
              <div
                className="border-l border-panel bg-accent-solid/40"
                style={{ width: percent(hold) }}
              />
            )}
          </div>
        </div>
      ))}
      <p className="leading-relaxed text-muted-fg">
        {!visible ? (
          "The response arrives before the indicator needs to appear. No flash or extra wait."
        ) : extra ? (
          <>
            <strong className="font-medium text-fg">{extra} ms extra wait.</strong> The minimum
            keeps the indicator on screen until {end} ms. Reduce it to {request - delay} ms to show
            results immediately.
          </>
        ) : (
          "No extra wait. The indicator disappears as soon as the response arrives."
        )}
      </p>
    </section>
  );
}

export default function LoadingLab() {
  const [params, setParams] = useSearchParams();
  const { indicator, timing } = labSettings(params);
  const amicro = indicator.source === "amicro";
  const { result, retry } = useSimulation(amicro ? indicator.id : undefined);
  const demo = result && "view" in result ? result : undefined;
  const code = amicro && !demo ? undefined : loadingContent(indicator.id, timing, demo?.source);
  function adjust(key?: string, value?: string | number) {
    const next = new URLSearchParams(window.location.search);
    if (key && value !== undefined) next.set(key, String(value));
    setParams(key ? next : { indicator: indicator.id }, {
      replace: true,
      state: { keepScroll: true },
    });
  }
  return (
    <div className="@container space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Loading Lab</h1>
          <p className="mt-1.5 text-sm text-muted-fg">
            Simulate a request to see when a loading indicator helps and when it just flashes.
          </p>
        </div>
        <CopyButton text={window.location.href} label="Copy link" showLabel />
      </header>
      <div className="grid items-start gap-5 @min-[800px]:grid-cols-[minmax(0,1.5fr)_minmax(19rem,1fr)]">
        <div className="min-w-0 space-y-5 rounded-2xl border border-border bg-panel p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Select
              className="min-w-0 max-w-full flex-1 basis-40"
              aria-label="Loading indicator"
              value={indicator.id}
              onChange={(e) => adjust("indicator", e.target.value)}
            >
              {(["loadingdev", "genloaders", "amicro"] as const).map((source) => (
                <optgroup key={source} label={sourceById.get(source)!.name}>
                  {indicators
                    .filter((item) => item.source === source)
                    .map((item) => (
                      <option value={item.id} key={item.id}>
                        {item.name.replace(" Loader:", " ·")}
                      </option>
                    ))}
                </optgroup>
              ))}
            </Select>
            <IndicatorPicker current={indicator.id} onSelect={(id) => adjust("indicator", id)} />
            <Link className="vault-control" to={"/component/" + indicator.id}>
              Customize <ArrowUpRight size={14} />
            </Link>
          </div>
          <div
            role="group"
            aria-label="Request duration presets"
            className="grid grid-cols-3 gap-2"
          >
            {(
              [
                ["Fast", 100],
                ["Typical", 800],
                ["Slow", 2400],
              ] as const
            ).map(([name, ms]) => (
              <Button
                key={name}
                variant={timing.request === ms ? "default" : "outline"}
                aria-pressed={timing.request === ms}
                onClick={() => adjust("request", ms)}
              >
                {name}
              </Button>
            ))}
          </div>
          {code ? (
            <Comparison
              key={params.toString()}
              id={indicator.id}
              timing={timing}
              view={demo?.view}
            />
          ) : (
            <div className="grid min-h-64 place-content-center justify-items-center gap-3 text-sm text-muted-fg">
              {result ? (
                <>
                  <p role="alert">Couldn’t load this indicator.</p>
                  <Button onClick={retry}>Retry</Button>
                </>
              ) : (
                <p role="status">Preparing {indicator.name}…</p>
              )}
            </div>
          )}
          <Timeline timing={timing} />
        </div>
        <section className="min-w-0 rounded-2xl border border-border bg-panel p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold tracking-tight">Timing</h2>
            <button className="vault-control" type="button" onClick={() => adjust()}>
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
          <div className="mt-5 space-y-4">
            {controls.map(({ key, label, min, max }) => (
              <div key={key}>
                <div className="flex flex-wrap justify-between gap-1 text-sm">
                  <label htmlFor={key}>{label}</label>
                  <span className="font-medium tabular-nums text-accent-text">
                    {timing[key]} ms
                  </span>
                </div>
                <input
                  id={key}
                  type="range"
                  min={min}
                  max={max}
                  step={50}
                  value={timing[key]}
                  aria-valuetext={timing[key] + " milliseconds"}
                  onChange={(e) => adjust(key, e.target.valueAsNumber)}
                  className="h-9 w-full cursor-pointer accent-accent-solid"
                />
              </div>
            ))}
          </div>
          <p className="mt-3 border-t border-border pt-4 text-sm leading-relaxed text-muted-fg">
            Delay skips the indicator on quick requests. Minimum visible time prevents a brief flash
            once it appears.
          </p>
          <Link
            to="/component/skullet-skeleton"
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent-text"
          >
            Try a skeleton layout <ArrowUpRight size={15} />
          </Link>
        </section>
      </div>
      {code && (
        <section className="min-w-0 space-y-4 rounded-2xl border border-border bg-panel p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-semibold tracking-tight">Use in React</h2>
              <p className="text-sm leading-relaxed text-muted-fg">
                Pass your request’s pending state to <code>LoadingContent</code>. Only the ZIP demo
                simulates the request.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <CopyButton key={code} text={code} label="Copy TSX" showLabel />
              <ProjectButton items={[indicator]} settings={timing} />
              <Button
                type="button"
                onClick={() => downloadText(code, "LoadingContent.tsx", "text/plain")}
              >
                <Download />
                Download .tsx
              </Button>
            </div>
          </div>
          <details className="text-sm">
            <summary className="cursor-pointer font-medium text-accent-text">
              Install and view code
            </summary>
            <div className="mt-3 space-y-3">
              {amicro && (
                <p>Include this file in your Tailwind CSS sources to style the indicator.</p>
              )}
              <CodeBlock code={installLine(examplePackages(indicator))} />
              <code className="block overflow-x-auto rounded-lg bg-muted p-3 text-xs">
                {"<LoadingContent pending={isFetching}>{results}</LoadingContent>"}
              </code>
              <pre
                tabIndex={0}
                aria-label="LoadingContent.tsx"
                className="max-h-96 overflow-auto overscroll-contain rounded-lg bg-[#0d1117] p-4 text-xs leading-relaxed text-zinc-100"
              >
                <code>{code}</code>
              </pre>
            </div>
          </details>
        </section>
      )}
    </div>
  );
}
