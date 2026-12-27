// UI Vault · Shared with exported React projects. Keep imports standalone.
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { Group, Panel, Separator, useGroupRef } from "react-resizable-panels";

export interface SplitLayout {
  first: number;
  second: number;
  stacked: boolean;
  percent: number;
}

const control =
  "min-h-9 max-w-full cursor-pointer rounded-lg border border-zinc-300 bg-white px-2.5 text-[13px] font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export function SplitView({
  titles,
  layout,
  setLayout,
  renderExample,
}: {
  titles: string[];
  layout: SplitLayout;
  setLayout: Dispatch<SetStateAction<SplitLayout>>;
  renderExample: (index: number) => ReactNode;
}) {
  const group = useGroupRef();
  const { first, second, stacked, percent } = layout;
  function resize(value: number) {
    group.current?.setLayout({ first: value, second: 100 - value });
  }
  function pane(side: "first" | "second", index: number, other: number) {
    return (
      <Panel
        id={side}
        defaultSize={(side === "first" ? percent : 100 - percent) + "%"}
        minSize="20%"
      >
        <section className="flex h-full min-w-0 flex-col bg-white dark:bg-zinc-950">
          <div className="flex min-w-0 shrink-0 gap-2 border-b border-zinc-200 p-2 dark:border-zinc-800">
            <select
              aria-label={side === "first" ? "First example" : "Second example"}
              className={control + " min-w-0 w-full truncate"}
              value={index}
              onChange={(event) => {
                const next = Number(event.target.value);
                setLayout((old) => ({ ...old, [side]: next }));
              }}
            >
              {titles.map((name, i) => (
                <option key={i} disabled={i === other} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div key={index} className="min-h-0 flex-1 overflow-auto overscroll-contain">
            {renderExample(index)}
          </div>
        </section>
      </Panel>
    );
  }
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Workspace layout">
        <select
          className={control}
          aria-label="Pane arrangement"
          value={stacked ? "stack" : "split"}
          onChange={(event) => {
            const vertical = event.target.value === "stack";
            setLayout((old) => ({ ...old, stacked: vertical }));
          }}
        >
          <option value="split">Side by side</option>
          <option value="stack">Stacked</option>
        </select>
        <button
          type="button"
          className={control}
          onClick={() => setLayout((old) => ({ ...old, first: second, second: first }))}
        >
          Swap
        </button>
        <label className="ml-auto flex items-center gap-1.5 text-xs">
          <span className="sr-only">First pane size</span>
          <input
            className="w-24 max-w-[28vw] cursor-pointer accent-teal-600"
            type="range"
            min={20}
            max={80}
            value={percent}
            onChange={(e) => resize(Number(e.target.value))}
          />
          <span className="min-w-14 text-center tabular-nums" aria-hidden="true">
            {percent} / {100 - percent}
          </span>
        </label>
        <button type="button" className={control} onClick={() => resize(50)}>
          Equal
        </button>
      </div>
      <div className="overflow-hidden rounded-xl border border-zinc-300 dark:border-zinc-700">
        <Group
          groupRef={group}
          orientation={stacked ? "vertical" : "horizontal"}
          style={{ height: "clamp(360px, 60dvh, 860px)" }}
          onLayoutChanged={(sizes) => {
            const next = Math.round(sizes.first);
            if (Number.isFinite(next))
              setLayout((old) => (old.percent === next ? old : { ...old, percent: next }));
          }}
        >
          {pane("first", first, second)}
          <Separator
            aria-label="Resize examples"
            className={
              "grid place-items-center bg-zinc-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-500 dark:bg-zinc-800 " +
              (stacked ? "h-3.5" : "w-3.5")
            }
          >
            <span
              aria-hidden="true"
              className={"rounded-full bg-zinc-400 " + (stacked ? "h-1 w-8" : "h-8 w-1")}
            />
          </Separator>
          {pane("second", second, first)}
        </Group>
      </div>
    </div>
  );
}
