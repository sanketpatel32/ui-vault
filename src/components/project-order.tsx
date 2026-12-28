import { useLayoutEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { EntrySummary } from "@/data";
import { sourceById } from "@/lib/registry";
import { moveExampleTo, selectedExamples } from "@/lib/project";
import { Modal } from "./modal";
import { SourceBadge } from "./source-badge";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

const pageSize = 8;

function MoveDialog({
  item,
  index,
  count,
  move,
  close,
}: {
  item: EntrySummary;
  index: number;
  count: number;
  move: (target: number) => void;
  close: () => void;
}) {
  const [position, setPosition] = useState(String(index + 1));
  return (
    <Modal title="Move example" onClose={close}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          move(Number(position) - 1);
        }}
      >
        <p className="break-words">
          <strong>{item.name}</strong> from {sourceById.get(item.source)!.name} is {index + 1} of{" "}
          {count}.
        </p>
        <label className="block space-y-1.5">
          <span className="font-medium">New position</span>
          <Input
            data-initial-focus=""
            type="number"
            inputMode="numeric"
            min={1}
            max={count}
            required
            step={1}
            value={position}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setPosition(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="vault-control" onClick={() => setPosition("1")}>
            First
          </button>
          <button
            type="button"
            className="vault-control"
            onClick={() => setPosition(String(count))}
          >
            Last
          </button>
          <Button type="submit" className="ml-auto" disabled={Number(position) === index + 1}>
            Move
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function ProjectOrder({
  items,
  update,
}: {
  items: EntrySummary[];
  update: (next: EntrySummary[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [moving, setMoving] = useState<string>();
  const [notice, setNotice] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const pending = useRef<{ id: string; index: number; action: string } | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const long = items.length > pageSize || search.length > 0;
  const matches = selectedExamples(items, search);
  const offset = Math.min(page, Math.floor(Math.max(matches.length - 1, 0) / pageSize)) * pageSize;
  const visible = matches.slice(offset, offset + pageSize);
  const movingIndex = items.findIndex((item) => item.id === moving);

  useLayoutEffect(() => {
    const target = pending.current;
    if (!target || items[target.index]?.id !== target.id) return;
    const button = list.current?.querySelector<HTMLButtonElement>(
      `[data-position="${target.index}"] [data-action="${target.action}"]`,
    );
    if (button) {
      pending.current = null;
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: "nearest" });
    }
  }, [items]);

  function move(from: number, to: number, action: string) {
    const next = moveExampleTo(items, from, to);
    if (next === items) return;
    const item = items[from];
    pending.current = { id: item.id, index: to, action };
    setSearch("");
    setMoving(undefined);
    setPage(Math.floor(to / pageSize));
    setNotice(item.name + " moved to position " + (to + 1) + " of " + items.length + ".");
    update(next);
  }

  return (
    <div className="space-y-2">
      <span role="status" className="sr-only">
        {notice}
      </span>
      {long && (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            ref={field}
            type="search"
            aria-label="Search selected examples"
            placeholder="Find in project"
            className="min-w-0 flex-1 basis-32 text-base sm:text-sm"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
          <div className="ml-auto flex items-center gap-1">
            <span className="text-xs text-muted-fg tabular-nums" role="status">
              {visible.length ? (
                <>
                  {offset + 1}–{offset + visible.length} of {matches.length}
                </>
              ) : (
                "No matches"
              )}
            </span>
            {matches.length > pageSize && (
              <>
                <button
                  type="button"
                  aria-label="Previous selected examples"
                  className="vault-icon disabled:opacity-30"
                  disabled={!offset}
                  onClick={() => setPage(offset / pageSize - 1)}
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Next selected examples"
                  className="vault-icon disabled:opacity-30"
                  disabled={offset + pageSize >= matches.length}
                  onClick={() => setPage(offset / pageSize + 1)}
                >
                  <ChevronRight size={15} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {!matches.length && (
        <button
          className="vault-control"
          type="button"
          onClick={() => {
            setSearch("");
            setPage(0);
            field.current?.focus();
          }}
        >
          Clear search
        </button>
      )}
      <ol
        key={offset + "-" + search}
        ref={list}
        className="max-h-[min(36dvh,23rem)] divide-y divide-border overflow-y-auto overscroll-contain border-y border-border"
      >
        {visible.map(({ item, index }) => {
          const name = item.name + " from " + sourceById.get(item.source)!.name;
          return (
            <li
              key={item.id}
              value={index + 1}
              data-position={index}
              className="flex items-center gap-1 py-2"
            >
              <button
                type="button"
                data-action="move"
                title="Move to position"
                aria-label={"Move " + name + " to a new position, currently " + (index + 1)}
                aria-haspopup="dialog"
                disabled={items.length === 1}
                onClick={() => setMoving(item.id)}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1 text-left enabled:cursor-pointer focus-visible:-outline-offset-2"
              >
                <span className="shrink-0 rounded border border-border bg-bg px-1.5 py-1 text-xs tabular-nums text-accent-text">
                  {index + 1}
                </span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="line-clamp-2 text-sm font-medium [overflow-wrap:anywhere]">
                    {item.name}
                  </span>
                  <SourceBadge source={item.source} />
                </span>
              </button>
              {!search.trim() && (
                <>
                  <button
                    type="button"
                    data-action="up"
                    className="vault-icon aria-disabled:opacity-30"
                    aria-disabled={!index}
                    aria-label={"Move " + name + " up"}
                    onClick={() => move(index, index - 1, "up")}
                  >
                    <ChevronUp size={16} />
                  </button>
                  <button
                    type="button"
                    data-action="down"
                    className="vault-icon aria-disabled:opacity-30"
                    aria-disabled={index === items.length - 1}
                    aria-label={"Move " + name + " down"}
                    onClick={() => move(index, index + 1, "down")}
                  >
                    <ChevronDown size={16} />
                  </button>
                </>
              )}
              <button
                type="button"
                data-action="remove"
                className="vault-icon"
                aria-label={"Remove " + name}
                onClick={() => {
                  const next = items.filter((entry) => entry.id !== item.id);
                  const at = matches.findIndex((row) => row.item.id === item.id);
                  const neighbor = matches[at + 1] ?? matches[at - 1];
                  if (neighbor) {
                    pending.current = {
                      id: neighbor.item.id,
                      index: next.indexOf(neighbor.item),
                      action: "remove",
                    };
                  } else if (next.length) field.current?.focus();
                  setNotice(item.name + " removed from the project.");
                  update(next);
                }}
              >
                <X size={15} />
              </button>
            </li>
          );
        })}
      </ol>
      {items.length > 1 && !!matches.length && (
        <p className="text-xs text-muted-fg">Select a name to move it to any position.</p>
      )}
      {movingIndex >= 0 && (
        <MoveDialog
          item={items[movingIndex]}
          index={movingIndex}
          count={items.length}
          close={() => {
            setMoving(undefined);
            list.current
              ?.querySelector<HTMLButtonElement>(
                `[data-position="${movingIndex}"] [data-action="move"]`,
              )
              ?.focus();
          }}
          move={(to) => move(movingIndex, to, "move")}
        />
      )}
    </div>
  );
}
