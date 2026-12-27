import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  ChevronDown,
  FileArchive,
  Layers,
  LayoutGrid,
  List,
  Play,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { sources, type EntrySummary } from "@/data";
import { categoryBySlug, licensesWithCounts, sourceById } from "@/lib/registry";
import { stackLabel, livePageSize } from "@/lib/browse";
import { LICENSE_LABEL } from "@/lib/license";
import { FilterDialog } from "./filter-dialog";

const licenses = licensesWithCounts();
const libraries = [...sources].sort((a, b) => a.name.localeCompare(b.name));

export function FilterBar({
  pool,
  itemNotes,
  category,
  source,
  defaultSort,
}: {
  pool: EntrySummary[];
  itemNotes?: Record<string, string>;
  category?: string;
  source?: string;
  defaultSort: string;
}) {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const get = (key: string) => params.get(key) ?? "";
  function set(key: string, value: string) {
    // A previous navigation may still be rendering when two filters change together.
    const next = new URLSearchParams(window.location.search);
    if (key === "zip" && next.get("tag") === "project-zip") next.delete("tag");
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setParams(next, { replace: true });
  }
  const interactive = get("view") === "live";
  const list = get("view") === "list";
  const live = get("live") === "1";
  const zip = get("zip") === "1" || get("tag") === "project-zip";
  const sort = get("sort");
  const license = licenses.find((l) => l.license === get("lic"))?.license;
  const active = [
    { key: "cat", label: !category && (categoryBySlug.get(get("cat"))?.name || get("cat")) },
    {
      key: "lic",
      label: license ? LICENSE_LABEL[license] : get("lic"),
    },
    { key: "stack", label: stackLabel(get("stack")) },
    { key: "tag", label: get("tag") && "#" + get("tag") },
  ].filter((f) => f.label);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        {!source && (
          <label className="vault-control relative min-w-0 max-sm:flex-1 max-sm:justify-between">
            <Layers size={15} className="hidden text-muted-fg min-[420px]:block" />
            <span className="truncate sm:max-w-32">
              {sourceById.get(get("src"))?.name ?? "All libraries"}
            </span>
            <ChevronDown size={14} className="text-muted-fg" />
            <select
              value={get("src")}
              onChange={(e) => set("src", e.target.value)}
              aria-label="Filter by library"
              className="absolute inset-0 w-full cursor-pointer opacity-0"
            >
              <option value="">All libraries</option>
              {libraries.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          type="button"
          className="vault-control"
          onClick={() => setOpen(true)}
          aria-label="Filters"
          aria-haspopup="dialog"
        >
          <SlidersHorizontal size={15} />
          <span className="hidden min-[380px]:block">Filters</span>
          {active.length > 0 && <span className="text-accent-text">{active.length}</span>}
        </button>
        {open && (
          <FilterDialog
            category={category}
            source={source}
            pool={pool}
            itemNotes={itemNotes}
            onClose={() => setOpen(false)}
          />
        )}
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
        {interactive ? (
          <span className="text-[.8125rem] text-muted-fg">
            {livePageSize} <span className="hidden min-[420px]:inline">demos </span>per page
          </span>
        ) : (
          <button
            type="button"
            role="switch"
            aria-label="Live preview only"
            aria-checked={live}
            className="flex h-9 cursor-pointer items-center gap-2.5 rounded-md text-[.8125rem] font-medium text-muted-fg hover:text-fg aria-checked:text-fg"
            onClick={() => set("live", live ? "" : "1")}
          >
            <span
              className={
                "inline-flex h-[18px] w-8 items-center rounded-full px-[3px] " +
                (live ? "justify-end bg-accent-solid" : "bg-faint-fg/45")
              }
            >
              <span className={"size-3 rounded-full " + (live ? "bg-accent-fg" : "bg-white")} />
            </span>
            <span>
              Live <span className="hidden sm:inline">preview </span>only
            </span>
          </button>
        )}
        <div className="flex min-w-0 flex-auto flex-wrap items-center justify-between gap-2 max-sm:w-full max-sm:basis-full sm:gap-3">
          <button
            type="button"
            className="vault-control shrink-0 aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-label="Project ZIP only"
            title="Show only components with a runnable React project"
            aria-pressed={zip}
            onClick={() => set("zip", zip ? "" : "1")}
          >
            <FileArchive className="hidden min-[360px]:block" size={15} />
            <span>
              <span className="hidden min-[430px]:inline">Project </span>ZIP
            </span>
          </button>
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <label className="relative flex h-9 items-center gap-2 rounded-md text-[.8125rem] font-medium text-muted-fg hover:text-fg">
              <ArrowDownWideNarrow className="hidden sm:block" size={16} />
              {sort === "name"
                ? "Name A–Z"
                : sort === "source"
                  ? "Library"
                  : get("q")
                    ? "Relevance"
                    : defaultSort}
              <ChevronDown size={14} />
              <select
                value={sort}
                onChange={(e) => set("sort", e.target.value)}
                aria-label="Sort results"
                className="absolute inset-0 w-full cursor-pointer opacity-0"
              >
                <option value="">{get("q") ? "Relevance" : defaultSort}</option>
                <option value="name">Name A–Z</option>
                <option value="source">Library</option>
              </select>
            </label>
            <div
              role="group"
              aria-label="View"
              className="flex items-center rounded-[9px] border border-border p-[3px]"
            >
              <button
                type="button"
                aria-label="Grid view"
                title="Grid view"
                aria-pressed={!list && !interactive}
                className="vault-icon h-7 w-8 aria-pressed:bg-muted aria-pressed:text-fg"
                onClick={() => set("view", "")}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                title="List view"
                aria-label="List view"
                aria-pressed={list}
                className="vault-icon h-7 w-8 aria-pressed:bg-muted aria-pressed:text-fg"
                onClick={() => set("view", "list")}
              >
                <List size={17} />
              </button>
              <button
                type="button"
                aria-label="Live view"
                title="Try interactive demos on this page"
                aria-pressed={interactive}
                className="vault-icon h-7 w-auto gap-1.5 px-2 text-xs font-medium aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
                onClick={() => set("view", "live")}
              >
                <Play size={13} /> Live
              </button>
            </div>
          </div>
        </div>
      </div>
      {active.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {active.map((f) => (
            <button
              type="button"
              key={f.key}
              className="vault-control max-w-full"
              onClick={() => set(f.key, "")}
            >
              <span className="truncate">{f.label}</span>
              <X size={14} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
