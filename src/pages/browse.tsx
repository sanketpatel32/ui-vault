import { Suspense, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ListChecks,
  Bookmark,
  Clock3,
  SearchX,
  Wrench,
  Columns2,
  ChevronDown,
  FolderPlus,
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";
import { kits } from "@/data/kits";
import { entries, type EntrySummary } from "@/data";
import { categoryBySlug, entryById, sourceById } from "@/lib/registry";
import { collections, draftSelection, favorites, recents, useStore } from "@/lib/store";
import { readFilters, resetFilters, searchRecovery } from "@/lib/search-recovery";
import { browseResults, liveOnly } from "@/lib/browse";
import { isIndicator } from "@/lib/loading-lab";
import { comparableDemos, controlName, nameKey } from "@/lib/alternatives";
import { libraryQuery, toggleExactName } from "@/lib/search";
import { FilterBar } from "@/components/filter-bar";
import { EntryGrid } from "@/components/entry-grid";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/copy-button";
import { OrganizeCollection } from "@/components/organize-collection";
import { PinSearch } from "@/components/pinned-searches";
import { LibraryBackup } from "@/components/library-backup";
import { IconPackButton } from "@/components/icon-pack-button";
import { ProjectLink } from "@/components/project-button";
import { ExportButton } from "@/components/export-button";
import { readShortlist } from "@/lib/shortlist";
import { EditCollection } from "./collections";
import { SourceInfo } from "./source";
import type { Selection } from "@/lib/use-selection";
import { CompareSaved, ComparisonDialog } from "@/components/comparison-dialog";
import { ReviewShortlist, SelectionTray } from "@/components/selection";

const curated = [...entries].sort(
  (a, b) =>
    (a.cover ?? Infinity) - (b.cover ?? Infinity) ||
    Number(!!b.thumbnail) - Number(!!a.thumbnail) ||
    Number(!!b.previewKey) - Number(!!a.previewKey) ||
    Number(!!b.featured) - Number(!!a.featured),
);

function SearchRecovery({
  pool,
  itemNotes,
  category,
  source,
}: {
  pool: EntrySummary[];
  itemNotes?: Record<string, string>;
  category?: string;
  source?: string;
}) {
  const [params, setParams] = useSearchParams();
  const { alternatives, unknown } = searchRecovery(params, pool, { source, category }, itemNotes);
  const downloadable = params.get("zip") === "1" || params.get("tag") === "project-zip";
  function change(next: URLSearchParams) {
    document.getElementById("main")?.focus({ preventScroll: true });
    setParams(next, { replace: true });
  }
  return (
    <EmptyState
      icon={<SearchX />}
      title={
        unknown
          ? "Unknown library"
          : downloadable
            ? "No downloadable projects match"
            : liveOnly(params)
              ? "No live demos in these results"
              : "No matching components"
      }
      description={
        unknown
          ? "Type @ and choose a library from the suggestions."
          : alternatives.length
            ? "Choose a change to see matching components."
            : "Try another name or clear your search and filters."
      }
      action={
        <div className="grid max-w-full gap-2">
          {alternatives.map(({ label, count, params: next }) => (
            <button
              key={label}
              type="button"
              onClick={() => change(next)}
              className="flex min-h-11 items-center justify-between gap-4 rounded-lg border border-border bg-panel px-3 py-2 text-left text-sm font-medium"
            >
              <span>{label}</span>
              <span className="shrink-0 text-xs tabular-nums text-accent-text">
                {count.toLocaleString("en-US")} {count === 1 ? "result" : "results"}
              </span>
            </button>
          ))}
          <Button
            variant="ghost"
            className="min-h-11 whitespace-normal"
            onClick={() => change(resetFilters(params))}
          >
            Clear search and filters
          </Button>
        </div>
      }
    />
  );
}

function SearchMatches({ items }: { items: EntrySummary[] }) {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const query = params.get("q") ?? "";
  const { text, exact, unknown } = libraryQuery(query);
  const key = nameKey(text);
  if (!key || unknown || text.includes('"')) return null;
  const matches = exact ? items : items.filter((item) => nameKey(item.name) === key);
  const demos = comparableDemos(matches);
  if (!exact && (!matches.length || (items.length === matches.length && demos.length < 2)))
    return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <button
        type="button"
        className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
        aria-pressed={exact}
        onClick={() => {
          const next = new URLSearchParams(params);
          next.set("q", toggleExactName(query));
          next.delete("page");
          setParams(next);
        }}
      >
        Exact name ({matches.length})
      </button>
      {demos.length > 1 && (
        <button
          type="button"
          className="vault-control max-w-full"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <Columns2 size={15} className="shrink-0" />
          <span className="hidden truncate sm:inline">
            Compare {controlName(demos[0].name)} across {demos.length} libraries
          </span>
          <span className="sm:hidden">Compare {demos.length} demos</span>
        </button>
      )}
      {open && demos.length > 1 && (
        <ComparisonDialog items={demos} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

function ResultActions({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        className="vault-control ml-auto aria-expanded:text-accent-text sm:hidden"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        Actions <ChevronDown size={15} className={expanded ? "rotate-180" : ""} />
      </button>
      {/* Only hide the triggers. An open dialog must survive a narrower viewport. */}
      <div
        id={id}
        className={
          (expanded ? "grid" : "contents max-sm:[&>button]:hidden") +
          " w-full gap-2 rounded-xl border border-border bg-panel p-2 sm:contents max-sm:[&>button]:min-h-11 min-[420px]:grid-cols-2"
        }
      >
        {children}
      </div>
    </>
  );
}

export function Browse({
  sharedPick,
  collection,
  selection,
}: {
  sharedPick?: string;
  selection?: Selection;
  collection?: "saved" | "recent" | "project" | "shortlist";
}) {
  const { slug, sourceId, collectionId } = useParams();
  const [params, setParams] = useSearchParams();
  const category = categoryBySlug.get(slug ?? "");
  const source = sourceById.get(sourceId ?? "");
  const saved = collection === "saved";
  const shortlist = collection === "shortlist";
  const library = useStore(shortlist ? draftSelection : saved ? favorites : recents);
  const project = useStore(collections).find((c) => c.id === collectionId);
  const pick = !collection && !slug && !sourceId ? (sharedPick ?? params.get("pick")) : null;
  const shared = useMemo(() => (pick !== null ? readShortlist(pick) : null), [pick]);
  const ids = shared?.ids ?? project?.ids ?? library;
  const personal = shortlist || saved || !!project || !!shared;
  const pool = useMemo(() => {
    const rows =
      collection || shared
        ? ids.map((id) => entryById.get(id)).filter((e): e is EntrySummary => !!e)
        : curated;
    return saved ? rows.reverse() : rows;
  }, [collection, shared, ids, saved]);
  const items = useMemo(() => {
    return browseResults(
      readFilters(params, { source: sourceId, category: slug }),
      pool,
      project?.itemNotes,
    );
  }, [pool, params, slug, sourceId, project?.itemNotes]);
  const indicator = source && items.find(isIndicator);
  // End comparison if a removal or search leaves fewer than two choices.
  useEffect(() => {
    if (!personal || items.length >= 2 || params.get("compare") !== "1") return;
    const next = new URLSearchParams(params);
    next.delete("compare");
    setParams(next, { replace: true });
  }, [personal, items.length, params, setParams]);
  if (shared && !ids.length)
    return (
      <EmptyState
        title="This shortlist is unavailable"
        description="The shared link has no components in the current library."
        action={
          <Link className="vault-control" to="/">
            Explore components
          </Link>
        }
      />
    );
  if (collection === "project" && !project)
    return (
      <EmptyState
        title="Collection unavailable"
        description="Collections live in the browser where you created them."
        action={
          <Link className="vault-control" to="/collections">
            View collections
          </Link>
        }
      />
    );
  if ((slug && !category) || (sourceId && !source))
    return (
      <EmptyState
        title={slug ? "Unknown category" : "Unknown library"}
        description="This link doesn’t match anything in the catalog."
        action={<Link to="/">Explore components</Link>}
      />
    );
  const libraries = new Set(items.map((e) => e.source)).size;
  const empty = collection && ids.length === 0;
  const selectable = !personal && selection;
  const picking = selectable && selection.items ? selection : undefined;
  const comparing = personal && items.length > 1 && params.get("compare") === "1";
  function toggleCompare() {
    const next = new URLSearchParams(params);
    if (comparing) next.delete("compare");
    else next.set("compare", "1");
    setParams(next);
  }
  const title =
    (shared ? "Shared shortlist" : undefined) ??
    project?.name ??
    category?.name ??
    source?.name ??
    (shortlist ? "Shortlist" : saved ? "Saved" : collection ? "Recently viewed" : "Explore");
  return (
    <div className="space-y-5">
      {project && (
        <Link
          to="/collections"
          className="inline-flex items-center gap-1.5 text-sm text-muted-fg hover:text-fg"
        >
          <ArrowLeft size={15} />
          Collections
        </Link>
      )}
      <div
        className={
          "flex flex-wrap items-center justify-between gap-3 " +
          (selectable && !collection
            ? "max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-y-1.5"
            : "")
        }
      >
        <div
          className={
            "min-w-0 flex-auto [overflow-wrap:anywhere] " +
            (selectable && !collection ? "max-sm:contents" : "")
          }
        >
          <h1 className="text-[1.875rem] font-semibold leading-tight tracking-[-.04em]">{title}</h1>
          <p
            role="status"
            className="max-sm:row-start-2 max-sm:col-span-full sm:mt-1.5 text-sm text-muted-fg"
          >
            {items.length.toLocaleString("en-US")} {items.length === 1 ? "component" : "components"}
            {libraries > 0 &&
              !source &&
              " from " + libraries + (libraries === 1 ? " library" : " libraries")}
          </p>
        </div>
        {selectable && (!empty || picking) && (
          <div className="flex items-center gap-2">
            {!collection && !category && !source && !params.size && !picking && (
              <Link to="/tools" className="vault-control max-[370px]:hidden sm:h-11 hover:bg-muted">
                <Wrench size={15} />
                Tools
              </Link>
            )}
            {!collection && <PinSearch category={slug} source={sourceId} />}
            <button
              type="button"
              aria-pressed={!!picking}
              className="vault-control sm:h-11 aria-pressed:text-accent-text"
              onClick={picking ? selection.stop : selection.start}
            >
              <ListChecks size={16} />
              {picking ? "Done" : selection.count ? "Resume (" + selection.count + ")" : "Select"}
            </button>
          </div>
        )}
        {!personal &&
          !picking &&
          items.length > 0 &&
          (params.get("zip") === "1" || params.get("tag") === "project-zip") && (
            <div className="max-sm:col-span-full">
              <ProjectLink items={items} />
            </div>
          )}
        {!collection && !category && !source && !shared && !params.size && (
          <Link
            to="/kits"
            className="vault-control hidden h-11 gap-2.5 hover:bg-muted sm:inline-flex"
          >
            <span className="flex -space-x-2">
              {kits.slice(0, 3).map((kit) => (
                <img
                  key={kit.slug}
                  src={import.meta.env.BASE_URL + "covers/" + kit.picks[0][0] + ".webp"}
                  alt=""
                  width="32"
                  height="26"
                  className="h-[26px] w-8 rounded-md object-cover ring-2 ring-panel"
                />
              ))}
            </span>
            Starter kits
            <ArrowUpRight size={15} className="text-muted-fg" />
          </Link>
        )}
        {personal && !(shortlist && empty) && (
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
            {comparing ? (
              <button type="button" className="vault-control" aria-pressed onClick={toggleCompare}>
                <Columns2 size={16} /> End comparison
              </button>
            ) : (
              <>
                {shortlist ? (
                  <ReviewShortlist items={pool} />
                ) : project ? (
                  <EditCollection project={project} />
                ) : (
                  items.length > 0 && <EditCollection initialIds={items.map((e) => e.id)} />
                )}
                {items.length || (project && !empty) ? (
                  <ResultActions key={project?.id ?? collection ?? "shared"}>
                    {shortlist && <EditCollection initialIds={items.map((e) => e.id)} />}
                    {saved && <LibraryBackup />}
                    {project && <OrganizeCollection project={project} />}
                    {items.length > 1 && (
                      <button
                        type="button"
                        className="vault-control"
                        aria-pressed={false}
                        onClick={toggleCompare}
                      >
                        <Columns2 size={16} /> Compare
                      </button>
                    )}
                    {items.length > 0 && (
                      <>
                        <CopyButton entries={items} label="Copy install commands" showLabel />
                        <IconPackButton items={items} />
                        <ProjectLink items={items} />
                        <ExportButton
                          items={items}
                          notes={project?.notes}
                          itemNotes={project?.itemNotes}
                        />
                      </>
                    )}
                  </ResultActions>
                ) : (
                  saved && <LibraryBackup />
                )}
              </>
            )}
          </div>
        )}
      </div>
      {shortlist && draftSelection.isTemporary() && (
        <p role="alert" className="text-sm text-warning-text">
          Storage unavailable. Changes last until reload.
        </p>
      )}
      {shared && shared.missing > 0 && (
        <p role="status" className="text-sm text-warning-text">
          {shared.missing} unavailable {shared.missing === 1 ? "component was" : "components were"}{" "}
          skipped.
        </p>
      )}
      {project?.notes && (
        <p className="max-w-3xl whitespace-pre-wrap text-sm leading-relaxed text-muted-fg [overflow-wrap:anywhere]">
          {project.notes}
        </p>
      )}
      {project && collections.isTemporary() && (
        <p role="alert" className="text-sm text-warning-text">
          Storage unavailable. Changes last until reload.
        </p>
      )}
      {source &&
        ((source.id === "itshover" || indicator) && !picking ? (
          <div className="flex flex-wrap items-start gap-2">
            <div className="min-w-0 flex-1 basis-64">
              <SourceInfo source={source} />
            </div>
            <div className="sm:pt-2">
              {indicator ? (
                <Link className="vault-control" to={"/loaders?indicator=" + indicator.id}>
                  Test timing <ArrowUpRight size={15} />
                </Link>
              ) : (
                <IconPackButton items={items} />
              )}
            </div>
          </div>
        ) : (
          <SourceInfo source={source} />
        ))}
      {!empty && !comparing && (
        <FilterBar
          pool={pool}
          itemNotes={project?.itemNotes}
          category={slug}
          source={sourceId}
          defaultSort={
            shared
              ? "Shared order"
              : shortlist
                ? "Pick order"
                : project
                  ? "Collection order"
                  : collection
                    ? "Most recent"
                    : "Curated"
          }
        />
      )}
      {!comparing && !picking && !empty && params.get("q") && <SearchMatches items={items} />}
      {comparing ? (
        <Suspense fallback={<p role="status">Loading comparison…</p>}>
          <CompareSaved items={items} />
        </Suspense>
      ) : items.length > 0 ? (
        <EntryGrid
          project={project}
          selection={picking}
          items={items}
          list={params.get("view") === "list"}
          live={params.get("view") === "live"}
        />
      ) : shortlist && empty ? (
        <EmptyState
          title="Your shortlist is empty"
          icon={<ListChecks />}
          description="Choose Select in Explore or add a component from Quick view. Your shortlist stays in this browser."
          action={
            <Button asChild>
              <Link to="/">Explore components</Link>
            </Button>
          }
        />
      ) : empty ? (
        <EmptyState
          title={
            project
              ? "Add your first component"
              : saved
                ? "No saved components"
                : "No recent components"
          }
          icon={project ? <FolderPlus /> : saved ? <Bookmark /> : <Clock3 />}
          description={
            project
              ? "Use the folder button on a component to add it to this collection."
              : saved
                ? "Use the bookmark on a component to save it in this browser."
                : "Open a component and it’ll appear here for easy access."
          }
          action={
            <Button asChild>
              <Link to="/">Explore components</Link>
            </Button>
          }
        />
      ) : (
        <SearchRecovery
          pool={pool}
          source={sourceId}
          category={slug}
          itemNotes={project?.itemNotes}
        />
      )}
      {picking && <SelectionTray selection={picking} />}
    </div>
  );
}
