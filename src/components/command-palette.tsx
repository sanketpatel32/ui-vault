import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Clock3,
  X,
  Layers,
  Pin,
  Folder,
  Library,
  ArrowUpRight,
  AtSign,
  Shapes,
  Component,
  Wrench,
} from "lucide-react";
import { collections, pinnedSearches, recents, useStore } from "@/lib/store";
import { applyLibrary, jumpResults, type Destination } from "@/lib/quick-jump";
import { SourceBadge } from "@/components/source-badge";
import { cn } from "@/lib/utils";

const icons = {
  Page: ArrowUpRight,
  Tool: Wrench,
  Library,
  Collection: Folder,
  "Pinned search": Pin,
  Category: Shapes,
  "Starter kit": Layers,
  Component,
};
export function CommandPalette({
  open,
  onClose,
  playground,
}: {
  open: boolean;
  onClose: () => void;
  playground?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const placeholder = playground ? "Search live components" : "Search UI Vault";
  const recent = useStore(recents);
  const projects = useStore(collections);
  const pins = useStore(pinnedSearches);
  const listboxId = useId();
  const optionId = (i: number) => `${listboxId}-option-${i}`;

  const results = useMemo(
    () => (open ? jumpResults(query, !!playground, recent, projects, pins) : []),
    [open, query, playground, recent, projects, pins],
  );

  // Reset transient state during render when the palette opens or the query changes.
  const [wasOpen, setWasOpen] = useState(open);
  const [prevQuery, setPrevQuery] = useState(query);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setActive(0);
    }
  } else if (query !== prevQuery) {
    setPrevQuery(query);
    setActive(0);
  }

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[aria-selected="true"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  function choose(choice: Destination, tryDemo = false) {
    if (choice.filter) {
      setQuery(applyLibrary(query, choice.filter));
      input.current?.focus();
      return;
    }
    if (playground && choice.entry)
      void navigate(
        { pathname: "/playground/" + choice.entry.id, search: location.search },
        { replace: true, state: location.state },
      );
    else if (tryDemo && choice.entry?.previewKey)
      void navigate("/playground/" + choice.entry.id, { state: { fromVault: true } });
    else void navigate(choice.path, choice.entry ? { state: { fromCatalog: true } } : {});
    onClose();
  }

  function searchAll() {
    const filter = results[active]?.filter;
    void navigate(
      "/?" + new URLSearchParams({ q: (filter ? applyLibrary(query, filter) : query).trim() }),
    );
    onClose();
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      {...{ closedby: "any" }}
      aria-label="Quick jump"
      className="mx-auto mt-[12dvh] w-[min(38rem,94vw)] overflow-clip rounded-2xl border border-border bg-panel text-fg shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex items-center gap-2.5 border-b border-border px-4">
        <Search size={16} className="shrink-0 text-muted-fg" />
        <input
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (!playground && e.key === "Enter" && (e.metaKey || e.ctrlKey) && query.trim()) {
              e.preventDefault();
              searchAll();
              return;
            }
            if (!results.length) return;
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              setActive(
                (i) => (i + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length,
              );
            }
            if (e.key === "Enter" && results[active]) {
              e.preventDefault();
              choose(results[active], e.altKey);
            }
          }}
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={results[active] ? optionId(active) : undefined}
          aria-label={placeholder}
          placeholder={placeholder + "…"}
          className="h-12 w-full min-w-0 bg-transparent text-base sm:text-sm text-fg outline-none placeholder:text-faint-fg"
        />
        <button
          type="button"
          className="vault-control shrink-0 text-xs"
          aria-label="Filter by library"
          title="Filter by library"
          onClick={() => {
            if (!/(?:^|\s)@\S*$/.test(query)) setQuery(query.trim() ? query.trim() + " @" : "@");
            input.current?.focus();
          }}
        >
          <AtSign size={14} />
          <span className="hidden sm:inline">Library</span>
        </button>
        <button
          type="button"
          aria-label="Close quick jump"
          className="vault-icon"
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </div>

      <p role="status" className="sr-only">
        {results.length === 0
          ? "No results"
          : `${results.length} ${results.length === 1 ? "result" : "results"}`}
      </p>

      <div className="max-h-[46dvh] overflow-y-auto overscroll-contain p-2">
        {!query.trim() && (
          <p className="flex items-center gap-1.5 px-2 pb-1.5 text-[11px] font-medium text-faint-fg">
            <Clock3 size={12} />{" "}
            {playground ? "Recent and featured demos" : "Recent components and shortcuts"}
          </p>
        )}
        {results[0]?.filter && (
          <p className="px-2 py-1 text-xs text-muted-fg">
            Choose a library. Type @ again to include another.
          </p>
        )}
        {results.length === 0 && (
          <p className="px-2 py-8 text-center text-sm text-muted-fg [overflow-wrap:anywhere]">
            Nothing matches “{query}”
          </p>
        )}
        <div ref={listRef} id={listboxId} role="listbox" aria-label="Search results">
          {results.map((choice, i) => {
            const { entry, title, kind } = choice;
            const Icon = icons[kind];
            return (
              <div
                key={choice.path}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                  i === active ? "bg-accent-soft" : "hover:bg-muted",
                )}
                onMouseMove={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(event) => choose(choice, event.altKey)}
              >
                {entry?.thumbnail ? (
                  <img
                    loading="lazy"
                    src={import.meta.env.BASE_URL + "covers/" + entry.id + ".webp"}
                    alt=""
                    width="58"
                    height="34"
                    className="h-[34px] w-[58px] shrink-0 rounded-md object-cover"
                  />
                ) : (
                  <span className="grid h-[34px] w-[58px] shrink-0 place-items-center rounded-md border border-border bg-panel text-muted-fg">
                    <Icon size={16} />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-sm font-medium",
                      i === active ? "text-accent-text" : "text-fg",
                    )}
                  >
                    {title}
                  </p>
                  {entry && <p className="truncate text-xs text-muted-fg">{entry.description}</p>}
                </div>
                {entry ? (
                  <SourceBadge source={entry.source} className="max-w-[28%] shrink-0" />
                ) : (
                  <span className="shrink-0 text-xs text-muted-fg">
                    {choice.filter ? "@" + choice.filter : kind}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-4 py-2 text-[11px] text-faint-fg">
        <span>↑↓ navigate</span>
        <span>{results[active]?.filter ? "↵ add library" : "↵ open"}</span>
        <span>esc close</span>
        {!playground && results[active]?.entry?.previewKey && (
          <span className="hidden sm:inline">alt ↵ playground</span>
        )}
        {!playground && query.trim() && (
          <button
            type="button"
            className="ml-auto cursor-pointer font-medium text-accent-text"
            onClick={searchAll}
          >
            Search all <span className="hidden sm:inline">Ctrl / ⌘ ↵</span>
          </button>
        )}
      </div>
    </dialog>
  );
}
