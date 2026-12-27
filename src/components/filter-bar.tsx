import { useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  Check,
  ChevronDown,
  Layers,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { categories, entries, sources } from "@/data";
import { categoryBySlug, licensesWithCounts, sourceById } from "@/lib/registry";
import { LICENSE_LABEL } from "@/lib/license";
import { Select } from "@/components/ui/input";

const licenses = licensesWithCounts();
const tags = [...new Set(entries.flatMap((e) => e.tags))].sort((a, b) => a.localeCompare(b));
const libraries = [...sources].sort((a, b) => a.name.localeCompare(b.name));

export function FilterBar({
  category,
  source,
  defaultSort,
}: {
  category?: string;
  source?: string;
  defaultSort: string;
}) {
  const [params, setParams] = useSearchParams();
  const dialog = useRef<HTMLDialogElement>(null);
  const get = (key: string) => params.get(key) ?? "";
  function set(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setParams(next, { replace: true });
  }
  const list = get("view") === "list";
  const live = get("live") === "1";
  const sort = get("sort");
  const active = [
    { key: "cat", label: !category && (categoryBySlug.get(get("cat"))?.name || get("cat")) },
    {
      key: "lic",
      label: licenses.find((l) => l.license === get("lic"))?.license.toUpperCase() ?? get("lic"),
    },
    { key: "tag", label: get("tag") && "#" + get("tag") },
  ].filter((f) => f.label);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        {!source && (
          <label className="vault-control relative min-w-0">
            <Layers size={15} className="text-muted-fg" />
            <span className="max-w-32 truncate">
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
          onClick={() => dialog.current?.showModal()}
          aria-label="Filters"
          aria-haspopup="dialog"
        >
          <SlidersHorizontal size={15} />
          Filters{active.length > 0 && <span className="text-accent-text">{active.length}</span>}
        </button>
        <dialog
          ref={dialog}
          aria-label="Filters"
          {...{ closedby: "any" }}
          className="fixed inset-0 m-auto w-[min(22rem,92vw)] max-h-[90dvh] space-y-4 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-panel p-5 text-sm text-fg shadow-2xl backdrop:bg-black/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filters</h2>
            <button
              type="button"
              className="vault-icon"
              aria-label="Close filters"
              onClick={() => dialog.current?.close()}
            >
              <X size={16} />
            </button>
          </div>
          {!category && (
            <label className="grid gap-2">
              Category
              <Select
                aria-label="Category"
                value={get("cat")}
                onChange={(e) => set("cat", e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </label>
          )}
          <label className="grid gap-2">
            License
            <Select
              aria-label="License"
              value={get("lic")}
              onChange={(e) => set("lic", e.target.value)}
            >
              <option value="">Any license</option>
              {licenses.map(({ license }) => (
                <option key={license} value={license}>
                  {LICENSE_LABEL[license]}
                </option>
              ))}
            </Select>
          </label>
          <label className="grid gap-2">
            Tag
            <Select
              aria-label="Tag"
              value={get("tag")}
              onChange={(e) => set("tag", e.target.value)}
              className="min-w-0 w-full"
            >
              <option value="">All tags</option>
              {tags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </label>
          <div className="flex items-center justify-between">
            <button
              type="button"
              className="vault-control"
              onClick={() => {
                const p = new URLSearchParams(params);
                for (const key of ["cat", "tag", "lic", "page"]) p.delete(key);
                setParams(p, { replace: true });
              }}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="vault-control bg-accent-solid text-accent-fg"
            >
              <Check size={15} />
              Done
            </button>
          </div>
        </dialog>
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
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
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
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
              aria-pressed={!list}
              className="vault-icon h-7 w-8 aria-pressed:bg-muted aria-pressed:text-fg"
              onClick={() => set("view", "")}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={list}
              className="vault-icon h-7 w-8 aria-pressed:bg-muted aria-pressed:text-fg"
              onClick={() => set("view", "list")}
            >
              <List size={17} />
            </button>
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
