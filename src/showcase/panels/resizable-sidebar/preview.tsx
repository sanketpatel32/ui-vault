// UI Vault example · react-resizable-panels 4.12.3 (MIT) · 2026-12-28
// https://github.com/bvaughn/react-resizable-panels/tree/4.12.3#panel
"use client";
import { useEffect, useRef, useState } from "react";
import { Group, Panel, Separator, usePanelRef } from "react-resizable-panels";

const boards = [
  {
    name: "Website",
    initial: "W",
    tone: "bg-blue-100 text-blue-800",
    tasks: ["Approve the sitemap", "Review homepage copy", "Connect the domain"],
  },
  {
    name: "Brand",
    initial: "B",
    tone: "bg-violet-100 text-violet-800",
    tasks: ["Check logo sizes", "Export the icon set", "Send brand guide"],
  },
  {
    name: "Research",
    initial: "R",
    tone: "bg-amber-100 text-amber-900",
    tasks: ["Recruit testers", "Review sessions", "Publish findings"],
  },
];

export default function TaskSidebar() {
  const sidebar = usePanelRef();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (root.current && root.current.clientWidth < 360) sidebar.current?.collapse();
  }, [sidebar]);
  const [selected, setSelected] = useState(0);
  const [closed, setClosed] = useState(false);
  const [done, setDone] = useState<string[]>(["Approve the sitemap", "Check logo sizes"]);
  const board = boards[selected];
  const finished = board.tasks.filter((task) => done.includes(task)).length;
  return (
    <section
      ref={root}
      className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <header className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-700">
        <h2 className="font-semibold">Projects</h2>
        <button
          type="button"
          className="cursor-pointer rounded-lg border border-zinc-300 px-2 py-1.5 text-xs dark:border-zinc-600"
          onClick={() => {
            const panel = sidebar.current;
            if (panel?.isCollapsed()) panel.expand();
            else panel?.collapse();
          }}
        >
          {closed ? "Expand sidebar" : "Collapse sidebar"}
        </button>
      </header>
      <Group style={{ height: 234 }}>
        <Panel
          panelRef={sidebar}
          collapsible
          collapsedSize="52px"
          minSize="98px"
          defaultSize="34%"
          maxSize="55%"
          onResize={(size) => setClosed(size.inPixels < 75)}
        >
          <nav aria-label="Projects" className="@container min-h-full space-y-1 p-1.5">
            {boards.map(({ name, tone, initial }, i) => (
              <button
                type="button"
                key={name}
                onClick={() => setSelected(i)}
                aria-label={name}
                aria-pressed={i === selected}
                title={name}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg p-1.5 text-xs font-medium aria-pressed:bg-zinc-100 dark:aria-pressed:bg-zinc-800"
              >
                <span
                  className={
                    (closed ? "grid " : "hidden @min-[118px]:grid ") +
                    "size-7 shrink-0 place-items-center rounded-md font-semibold " +
                    tone
                  }
                >
                  {initial}
                </span>
                {!closed && <span className="truncate">{name}</span>}
              </button>
            ))}
          </nav>
        </Panel>
        <Separator
          aria-label="Resize projects sidebar"
          className="grid w-3 place-items-center bg-zinc-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-500 dark:bg-zinc-800"
        >
          <span className="h-7 w-1 rounded-full bg-zinc-400" />
        </Separator>
        <Panel minSize="40%">
          <div className="p-3">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <h3 className="font-semibold [overflow-wrap:anywhere]">{board.name}</h3>
              <span className="text-xs tabular-nums" role="status">
                {finished} of {board.tasks.length} done
              </span>
            </div>
            <progress
              className="my-2 block h-1.5 w-full accent-blue-500"
              max={board.tasks.length}
              value={finished}
              aria-label={board.name + " progress"}
            />
            {board.tasks.map((task) => (
              <label
                key={task}
                className="flex min-h-10 cursor-pointer items-center gap-2 py-1 text-[13px]"
              >
                <input
                  type="checkbox"
                  className="size-4 shrink-0 accent-blue-600"
                  checked={done.includes(task)}
                  onChange={(e) =>
                    setDone(
                      e.target.checked ? [...done, task] : done.filter((value) => value !== task),
                    )
                  }
                />
                <span
                  className={
                    "[overflow-wrap:anywhere]" +
                    (done.includes(task) ? " line-through text-zinc-600 dark:text-zinc-400" : "")
                  }
                >
                  {task}
                </span>
              </label>
            ))}
          </div>
        </Panel>
      </Group>
    </section>
  );
}
