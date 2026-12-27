import { useId, useState } from "react";
import { useLocation, Link, useSearchParams } from "react-router-dom";
import { Pin, PinOff, ChevronDown } from "lucide-react";
import { categoryBySlug, sourceById } from "@/lib/registry";
import { stackLabel } from "@/lib/browse";
import { pinSearch, pinnedSearches, searchKey, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Modal } from "./modal";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

function defaultName(query: string) {
  const p = new URLSearchParams(query);
  const cat = p.get("cat") ?? "";
  const src = p.get("src") ?? "";
  const terms = [
    p.get("q"),
    categoryBySlug.get(cat)?.name,
    sourceById.get(src)?.name,
    stackLabel(p.get("stack") ?? ""),
    p.get("tag") && "#" + p.get("tag"),
    p.get("lic")?.toUpperCase(),
    p.get("zip") === "1" && "Project ZIP",
    p.get("view") === "live" ? "Live demos" : p.get("live") === "1" && "Live",
  ];
  return (terms.filter(Boolean).join(" · ") || "My search").slice(0, 64);
}

export function PinSearch({ category, source }: { category?: string; source?: string }) {
  const [params] = useSearchParams();
  const query = searchKey(params, category, source);
  const active = useStore(pinnedSearches).find((p) => p.query === query);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const id = useId();
  if (!query || query.length > 4000) return null;
  return (
    <>
      <button
        className={cn("vault-control sm:h-11", active && "text-accent-text")}
        type="button"
        aria-label={active ? "Edit pinned search" : "Pin search"}
        title={active ? "Edit pinned search" : "Pin search"}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          setError("");
        }}
      >
        <Pin size={15} fill={active ? "currentColor" : "none"} />
        <span className="hidden sm:inline">{active ? "Pinned" : "Pin search"}</span>
      </button>
      {open && (
        <Modal title={active ? "Edit pinned search" : "Pin search"} onClose={() => setOpen(false)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                pinSearch(query, new FormData(e.currentTarget).get("name") as string);
                e.currentTarget.closest("dialog")?.close();
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          >
            <p className="text-sm leading-relaxed text-muted-fg">
              Reopen these filters, search terms, sort order and layout from the sidebar. Results
              update with the catalog.
            </p>
            <label className="grid gap-2 font-medium">
              Search name
              <Input
                data-initial-focus=""
                name="name"
                required
                maxLength={64}
                autoComplete="off"
                className="h-10 bg-bg text-base sm:text-sm"
                defaultValue={active?.name ?? defaultName(query)}
                onFocus={(e) => e.target.select()}
                aria-invalid={!!error}
                aria-describedby={error ? id : undefined}
                onChange={() => setError("")}
              />
            </label>
            {error && (
              <p role="alert" id={id} className="text-red-700 dark:text-red-300">
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-between gap-2">
              {active && (
                <Button
                  variant="outline"
                  type="button"
                  size="md"
                  onClick={(e) => {
                    pinnedSearches.replace(
                      pinnedSearches.getSnapshot().filter((p) => p.query !== query),
                    );
                    e.currentTarget.closest("dialog")?.close();
                  }}
                >
                  <PinOff />
                  Unpin
                </Button>
              )}
              <Button className="ml-auto" type="submit" size="md">
                {active ? "Save changes" : "Pin to sidebar"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

export function PinnedSearches({ onClose }: { onClose: () => void }) {
  const searches = useStore(pinnedSearches);
  const { pathname, search } = useLocation();
  if (!searches.length) return null;
  const active =
    pathname === "/browse" || pathname === "/" ? searchKey(new URLSearchParams(search)) : null;
  return (
    <details open className="nav-group mb-4">
      <summary className="mb-1 flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2 text-[.7rem] font-semibold uppercase tracking-[.105em] text-faint-fg hover:text-fg">
        Pinned searches <ChevronDown size={14} className="group-chevron" />
      </summary>
      {searches.map((s) => (
        <Link
          key={s.query}
          title={s.name}
          aria-current={s.query === active ? "page" : undefined}
          className={cn("nav-item", s.query === active && "nav-current")}
          to={"/browse?" + s.query}
          onClick={onClose}
        >
          <Pin size={15} />
          <span className="truncate">{s.name}</span>
        </Link>
      ))}
      {pinnedSearches.isTemporary() && (
        <p role="alert" className="px-3 text-xs text-warning-text">
          Storage unavailable. Changes last until reload.
        </p>
      )}
    </details>
  );
}
