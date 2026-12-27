// UI Vault example · react-resizable-panels 4.12.3 (MIT) · 2026-12-28
// https://github.com/bvaughn/react-resizable-panels/tree/4.12.3#group
"use client";
import { useState } from "react";
import { Group, Panel, Separator, useGroupRef } from "react-resizable-panels";

const palettes = [
  { name: "Estuary", colors: ["#112b39", "#16666c", "#49aea0", "#99e2c9", "#eef5cf"] },
  { name: "Apricot", colors: ["#461e36", "#ae4255", "#ef734b", "#ffb55a", "#ffecd2"] },
  { name: "Iris", colors: ["#161539", "#454281", "#8176da", "#bcaceb", "#ece7ff"] },
];

export default function PaletteSplit() {
  const ref = useGroupRef();
  const [current, setCurrent] = useState(0);
  const [stack, setStack] = useState(false);
  const { name, colors } = palettes[current];
  return (
    <section
      aria-label="Palette browser"
      className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 p-3 dark:border-zinc-700">
        <h2 className="font-semibold">Palettes</h2>
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            className="cursor-pointer rounded-md border border-zinc-300 px-2 py-1.5 text-xs dark:border-zinc-600"
            onClick={() => setStack(!stack)}
          >
            {stack ? "Side by side" : "Stack"}
          </button>
          <select
            aria-label="Palette list size"
            value=""
            className="cursor-pointer rounded-md border border-zinc-300 bg-transparent px-1.5 py-1 text-xs dark:border-zinc-600"
            onChange={(e) => {
              const percent = Number(e.target.value);
              ref.current?.setLayout({ list: percent, swatches: 100 - percent });
            }}
          >
            <option value="" disabled>
              Resize
            </option>
            {[35, 50, 65].map((n) => (
              <option key={n} value={n}>
                {n} / {100 - n}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Group
        key={String(stack)}
        groupRef={ref}
        orientation={stack ? "vertical" : "horizontal"}
        style={{ height: stack ? 322 : 246 }}
      >
        <Panel id="list" minSize="30%" defaultSize="38%">
          <div className={"grid content-start gap-1 p-2" + (stack ? " grid-cols-3" : "")}>
            {palettes.map(({ name, colors }, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={i === current}
                onClick={() => setCurrent(i)}
                className={
                  "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2 py-2.5 text-left text-xs font-medium aria-pressed:bg-zinc-100 dark:aria-pressed:bg-zinc-800 " +
                  (stack ? "flex-col justify-center" : "flex-wrap")
                }
              >
                <span
                  className="flex h-5 w-8 shrink-0 overflow-hidden rounded-md"
                  aria-hidden="true"
                >
                  {colors.slice(1, 4).map((color) => (
                    <span className="flex-1" key={color} style={{ background: color }} />
                  ))}
                </span>
                <span className="[overflow-wrap:anywhere]">{name}</span>
              </button>
            ))}
          </div>
        </Panel>
        <Separator
          aria-label="Resize palette list"
          className={
            "grid place-items-center bg-zinc-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-500 dark:bg-zinc-800 " +
            (stack ? "h-3" : "w-3")
          }
        >
          <span className={"rounded-full bg-zinc-400 " + (stack ? "h-1 w-7" : "h-7 w-1")} />
        </Separator>
        <Panel id="swatches" minSize={stack ? "30%" : "35%"}>
          <div className="flex min-h-full flex-col p-2" aria-live="polite">
            <h3 className="mb-2 font-semibold [overflow-wrap:anywhere]">{name}</h3>
            <div className="flex min-h-28 flex-1 flex-col overflow-hidden rounded-lg">
              {colors.map((color, i) => (
                <div
                  key={color}
                  style={{ background: color, color: i < 2 ? "white" : "#0c1024" }}
                  className="flex min-h-6 flex-1 items-center px-1 font-mono text-xs uppercase"
                >
                  {color}
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </Group>
    </section>
  );
}
