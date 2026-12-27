import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Check, FileCode2, ListChecks, Play, Plus, X } from "lucide-react";
import type { EntrySummary } from "@/data";
import {
  combineLibraries,
  matchLibraries,
  readNeeds,
  suggestNeeds,
  needLimit,
  type Need,
} from "@/lib/library-match";
import { stacks } from "@/lib/libraries";
import { stackLabel } from "@/lib/browse";
import { draftSelection, useStore } from "@/lib/store";
import { Input, Select } from "@/components/ui/input";
import { QuickView } from "@/components/quick-view";
import { SourceBadge } from "@/components/source-badge";
import { CopyButton } from "@/components/copy-button";
import { ProjectLink, ProjectButton } from "@/components/project-button";
import { EmptyState } from "@/components/empty-state";

function Picker({ needs, onChange }: { needs: Need[]; onChange: (next: Need[]) => void }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(6);
  const input = useRef<HTMLInputElement>(null);
  const suggestions = suggestNeeds(query, needs);
  const shortlist = readNeeds(useStore(draftSelection));
  const room = needLimit - needs.length;
  function select(next: Need[]) {
    onChange(next);
    setQuery("");
    setLimit(6);
    if (document.activeElement?.matches(":focus-visible"))
      input.current?.focus({ preventScroll: true });
  }
  function add(need: Need) {
    if (room) select([...needs, need]);
  }
  return (
    <section
      aria-label="Component list"
      className="space-y-3 rounded-2xl border border-border bg-panel p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-44 text-sm font-medium">
          Find a component{" "}
          <span className="font-normal text-muted-fg">
            ({needs.length}/{needLimit})
          </span>
          <Input
            type="search"
            value={query}
            autoComplete="off"
            ref={input}
            className="mt-2 block bg-bg text-base sm:text-sm"
            placeholder={room ? "Search by name…" : "List full"}
            aria-label="Find a component"
            readOnly={!room}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(6);
            }}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.nativeEvent.isComposing &&
                query.trim() &&
                suggestions.length
              ) {
                e.preventDefault();
                add(suggestions[0]);
              }
            }}
          />
        </label>
        {shortlist.needs.length > 0 && (
          <button type="button" className="vault-control" onClick={() => select(shortlist.needs)}>
            <ListChecks size={16} />
            {shortlist.extra ? "Use first " + needLimit + " from shortlist" : "Use shortlist"}
          </button>
        )}
        {needs.length > 0 && (
          <button type="button" className="vault-control" onClick={() => select([])}>
            Clear list
          </button>
        )}
      </div>
      {needs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {needs.map((n) => (
            <button
              key={n.id}
              type="button"
              className="vault-control max-w-full gap-2 bg-accent-soft text-accent-text"
              title={n.category}
              aria-label={"Remove " + n.name + " from " + n.category}
              onClick={() => select(needs.filter((other) => other !== n))}
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{n.name}</span> <X size={14} />
            </button>
          ))}
        </div>
      )}
      {!room ? (
        <p role="status" className="text-sm text-muted-fg">
          Remove a component to add another.
        </p>
      ) : (
        <div className="border-t border-border pt-3">
          <p role="status" className="mb-2 text-xs text-muted-fg">
            {query.trim()
              ? suggestions.length
                ? suggestions.length + " found · Enter adds the first result"
                : "No component by that name. Try a shorter search."
              : "Common across libraries"}
          </p>
          <div
            className={
              needs.length && !query.trim()
                ? "flex flex-wrap gap-2 max-sm:[&>button:nth-child(n+4)]:hidden"
                : "flex flex-wrap gap-2"
            }
          >
            {suggestions.slice(0, limit).map((n) => (
              <button
                type="button"
                key={n.id}
                className="vault-control max-w-full gap-1.5 text-left"
                title={n.category + " · " + n.choices.size + " libraries"}
                aria-label={"Add " + n.name + " from " + n.category}
                onClick={() => add(n)}
              >
                <Plus size={14} />
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {n.name}
                  {query.trim() && (
                    <span className="block text-xs font-normal text-muted-fg">{n.category}</span>
                  )}
                </span>
              </button>
            ))}
            {query.trim() && limit < suggestions.length && (
              <button type="button" className="vault-control" onClick={() => setLimit(limit + 12)}>
                Show more
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default function LibraryMatch() {
  const [params, setParams] = useSearchParams();
  const { needs, missing, extra } = readNeeds((params.get("needs") ?? "").split(","));
  const mode = params.get("mode");
  const availability = mode === "zip" || mode === "live" ? mode : "all";
  const stack = stacks.find((s) => s === params.get("stack")) ?? "";
  const full = params.get("full") === "1";
  const [view, setView] = useState<{ items: EntrySummary[]; start: number }>();
  const results = matchLibraries(needs, availability, stack);
  const complete = results.filter((row) => !row.missing.length);
  const shown = full ? complete : results;
  const first = !complete.length
    ? results.find((row) => row.source.id === params.get("first"))?.source
    : undefined;
  const combo =
    !complete.length && results.length ? combineLibraries(needs, results, first?.id) : null;
  function change(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true, state: { keepScroll: true } });
  }
  const share = new URL(window.location.href);
  share.search = new URLSearchParams({
    needs: needs.map((n) => n.id).join(","),
    ...(availability !== "all" ? { mode: availability } : {}),
    ...(stack ? { stack } : {}),
    ...(full ? { full: "1" } : {}),
    ...(first ? { first: first.id } : {}),
  }).toString();
  share.hash = "";
  return (
    <div className="space-y-5">
      <Link to="/libraries" className="inline-flex items-center gap-1 text-sm text-muted-fg">
        <ArrowLeft size={15} /> Libraries
      </Link>
      <header>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Match libraries</h1>
          {needs.length > 0 && (
            <CopyButton
              key={share.href}
              text={share.href}
              label="Copy match link"
              showLabel
              className="max-sm:[&>span]:sr-only"
            />
          )}
        </div>
        <p className="mt-1.5 text-sm text-muted-fg">
          Choose components to find libraries with the same names and categories.
        </p>
      </header>
      {(missing > 0 || extra > 0) && (
        <p role="status" className="text-sm text-warning-text">
          {missing > 0 && "Some components in the link are no longer available. "}
          {extra > 0 && "Showing the first " + needLimit + " distinct components."}
        </p>
      )}
      <Picker
        needs={needs}
        onChange={(next) => change({ needs: next.map((n) => n.id).join(",") })}
      />
      {needs.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              className="min-w-0 max-sm:flex-[1_1_8rem]"
              aria-label="Availability"
              value={availability}
              onChange={(e) => change({ mode: e.target.value })}
            >
              <option value="all">All formats</option>
              <option value="live">Live previews</option>
              <option value="zip">Project ZIP</option>
            </Select>
            <Select
              className="min-w-0 max-sm:flex-[1_1_8rem]"
              aria-label="Library stack"
              value={stack}
              onChange={(e) => change({ stack: e.target.value })}
            >
              <option value="">All stacks</option>
              {stacks.map((s) => (
                <option key={s} value={s}>
                  {stackLabel(s)}
                </option>
              ))}
            </Select>
            <label className="flex min-h-9 cursor-pointer items-center gap-2 px-2 text-sm">
              <input
                className="size-4 accent-accent-solid"
                type="checkbox"
                checked={full}
                onChange={() => change({ full: full ? "" : "1" })}
              />
              Complete only
            </label>
            <p className="ml-auto text-sm text-muted-fg" role="status">
              {complete.length} complete · {results.length - complete.length} partial
            </p>
          </div>
          {combo && (!full || combo.missing.length === 0) && (
            <section
              aria-label="Combined match"
              className="space-y-4 rounded-2xl border border-border bg-panel p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold tracking-tight" role="status">
                    {combo.items.length} of {needs.length} components with {combo.groups.length}{" "}
                    {combo.groups.length === 1 ? "library" : "libraries"}
                  </h2>
                  <p className="mt-1 text-[.8125rem] text-muted-fg">
                    {first
                      ? "Starts with " + first.name + " and adds the fewest other libraries."
                      : "The fewest libraries for the available components."}
                  </p>
                </div>
                {results.length > 1 && (
                  <label className="flex max-w-full items-center gap-2 text-sm text-muted-fg">
                    <span className="shrink-0">Start with</span>
                    <Select
                      aria-label="Start with"
                      className="min-w-0"
                      value={first?.id ?? ""}
                      onChange={(e) => change({ first: e.target.value })}
                    >
                      <option value="">Automatic</option>
                      {results.map(({ source }) => (
                        <option key={source.id} value={source.id}>
                          {source.name}
                        </option>
                      ))}
                    </Select>
                  </label>
                )}
              </div>
              <div className="divide-y divide-border rounded-xl border border-border bg-bg px-3">
                {combo.groups.map(({ source, items }) => (
                  <div key={source.id} className="flex flex-wrap items-center gap-2 py-3">
                    <SourceBadge
                      source={source.id}
                      className="basis-36 text-sm font-semibold text-fg"
                    />
                    <div className="flex min-w-0 flex-1 basis-60 flex-wrap gap-2">
                      {items.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          className="vault-control max-w-full"
                          aria-label={
                            "Preview " + item.name + " from " + source.name + " in combined match"
                          }
                          aria-haspopup="dialog"
                          onClick={() =>
                            setView({ items: combo.items, start: combo.items.indexOf(item) })
                          }
                        >
                          {item.previewKey ? <Play size={13} /> : <FileCode2 size={14} />}
                          <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {combo.missing.length > 0 && (
                <p className="text-sm text-warning-text [overflow-wrap:anywhere]">
                  Unavailable with these filters · {combo.missing.map((n) => n.name).join(", ")}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton
                  key={combo.items.map((item) => item.id).join()}
                  entries={combo.items}
                  label="Copy installs"
                  showLabel
                />
                <ProjectLink items={combo.items} />
                <ProjectButton items={combo.items} />
              </div>
            </section>
          )}
          {full && combo && !combo.missing.length ? (
            <button className="vault-control" type="button" onClick={() => change({ full: "" })}>
              Show individual libraries
            </button>
          ) : shown.length === 0 ? (
            <EmptyState
              title={
                full && results.length ? "No library covers the full list" : "No matching libraries"
              }
              description={
                full && results.length
                  ? "See which components each library has."
                  : "Try another technology or allow components without live previews."
              }
              action={
                <button
                  type="button"
                  className="vault-control"
                  onClick={() =>
                    change(
                      full && results.length ? { full: "" } : { full: "", mode: "", stack: "" },
                    )
                  }
                >
                  {full && results.length ? "Show partial matches" : "Clear filters"}
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,22rem),1fr))] gap-4">
              {shown.map(({ source, items, missing: gaps, live }) => (
                <article
                  key={source.id}
                  className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-panel p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2>
                      <Link to={"/source/" + source.id} className="inline-flex items-center gap-1">
                        <SourceBadge
                          source={source.id}
                          className="text-base font-semibold text-fg"
                        />
                        <ArrowUpRight size={16} />
                      </Link>
                    </h2>
                    <span
                      className={
                        "inline-flex items-center gap-1 text-sm font-medium tabular-nums " +
                        (gaps.length ? "text-muted-fg" : "text-accent-text")
                      }
                    >
                      {gaps.length === 0 && <Check size={16} />}
                      {items.length} of {needs.length}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((item, start) => (
                      <button
                        type="button"
                        key={item.id}
                        className="vault-control max-w-full bg-bg"
                        aria-label={"Quick view — " + item.name + " from " + source.name}
                        aria-haspopup="dialog"
                        onClick={() => setView({ items, start })}
                      >
                        {item.previewKey ? <Play size={13} /> : <FileCode2 size={14} />}
                        <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[.8125rem] leading-relaxed text-muted-fg [overflow-wrap:anywhere]">
                    {live} live · {items.length - live} install only
                    {gaps.length > 0 && (
                      <span className="mt-1 block">
                        Missing · {gaps.map((n) => n.name).join(", ")}
                      </span>
                    )}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-3">
                    <CopyButton
                      key={items.map((item) => item.id).join()}
                      entries={items}
                      label="Copy installs"
                      showLabel
                    />
                    <ProjectLink items={items} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
      {view && <QuickView {...view} onClose={() => setView(undefined)} />}
    </div>
  );
}
