import type { Collection } from "@/lib/store";
import { useState } from "react";
import { QuickView } from "./quick-view";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { EntrySummary } from "@/data";
import type { Selection } from "@/lib/use-selection";
import { livePageSize } from "@/lib/browse";
import { IconCard } from "./icon-card";
import { EntryCard } from "./entry-card";

export function EntryGrid({
  items,
  project,
  list = false,
  live = false,
  selection,
}: {
  items: EntrySummary[];
  project?: Collection;
  selection?: Selection;
  list?: boolean;
  live?: boolean;
}) {
  // Freeze the result order while the user saves entries or updates recents.
  const [view, setView] = useState<{ items: EntrySummary[]; start: number }>();
  const [params, setParams] = useSearchParams();
  const pageSize = live ? livePageSize : 24;
  const total = Math.ceil(items.length / pageSize);
  const page = Math.min(total, Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1));
  const start = (page - 1) * pageSize;
  const visible = items.slice(start, start + pageSize);
  const pageIds = visible.map((entry) => entry.id);
  const picked = selection ? pageIds.filter((id) => selection.ids.has(id)).length : 0;
  const compact =
    !live && !list && visible.every((item) => item.source === "itshover" && item.previewKey);
  const Card = compact ? IconCard : EntryCard;
  function go(next: number) {
    const p = new URLSearchParams(params);
    if (next === 1) p.delete("page");
    else p.set("page", String(next));
    setParams(p);
    document.getElementById("main")?.focus({ preventScroll: true });
  }
  return (
    <div>
      {selection && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 text-[.8125rem]">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 font-medium">
            <input
              type="checkbox"
              className="size-4 cursor-pointer accent-accent-solid"
              checked={picked === visible.length}
              ref={(input) => {
                if (input) input.indeterminate = picked > 0 && picked < visible.length;
              }}
              onChange={(event) => selection.selectItems(pageIds, event.target.checked)}
            />
            Select this page
            <span className="text-muted-fg tabular-nums">
              ({picked} of {visible.length})
            </span>
          </label>
          {selection.count > 0 &&
            (selection.temporary ? (
              <span role="alert" className="text-warning-text">
                Storage unavailable. Picks last until reload.
              </span>
            ) : (
              <span className="text-muted-fg">Selection saved in this browser</span>
            ))}
        </div>
      )}
      <div
        className={
          live
            ? "grid min-w-0 items-start gap-5 md:grid-cols-2"
            : list
              ? "entry-list"
              : compact
                ? "icon-grid"
                : "entry-grid"
        }
      >
        {visible.map((entry, i) => (
          <Card
            key={entry.id}
            entry={entry}
            project={project}
            selected={selection?.ids.has(entry.id)}
            onSelect={selection ? () => selection.toggle(entry) : undefined}
            list={list}
            live={live}
            onView={() => setView({ items, start: start + i })}
          />
        ))}
      </div>
      {view && <QuickView {...view} onClose={() => setView(undefined)} />}
      {total > 1 && (
        <nav
          aria-label="Results pages"
          className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-sm text-muted-fg"
        >
          <button
            type="button"
            className="vault-control"
            disabled={page === 1}
            onClick={() => go(page - 1)}
          >
            <ChevronLeft size={15} />
            <span className="max-sm:sr-only">Previous</span>
          </button>
          <label>
            Page{" "}
            <select
              value={page}
              aria-label="Page"
              className="cursor-pointer rounded-md bg-panel px-2 py-1"
              onChange={(e) => go(Number(e.target.value))}
            >
              {Array.from({ length: total }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>{" "}
            of {total}
          </label>
          <button
            type="button"
            className="vault-control"
            disabled={page === total}
            onClick={() => go(page + 1)}
          >
            <span className="max-sm:sr-only">Next</span>
            <ChevronRight size={15} />
          </button>
        </nav>
      )}
    </div>
  );
}
