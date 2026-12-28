import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronUp, ChevronDown, Eye, FolderCode, Search, X } from "lucide-react";
import { categories, sources, type EntrySummary } from "@/data";
import { EditCollection } from "./collections";
import { collections, draftSelection, favorites, useStore, projectDraft } from "@/lib/store";
import {
  projectResults,
  projectExamples,
  projectPath,
  sharedSplit,
  builderProject,
  moveExample,
} from "@/lib/project";
import { sourceById } from "@/lib/registry";
import { searchEntries } from "@/lib/search";
import { CheckProject, PackageFilter } from "@/components/check-project";
import { exampleStatus, packageLabels, type PackageCheck } from "@/lib/package-check";
import { ProjectPackages } from "@/components/project-packages";
import { ProjectButton, WorkspaceButton } from "@/components/project-button";
import { useCompactLink } from "@/lib/packed-picks";
import { PhoneLink } from "@/components/phone-link";
import { CopyButton } from "@/components/copy-button";
import { QuickView } from "@/components/quick-view";
import { SourceBadge } from "@/components/source-badge";
import { Select } from "@/components/ui/input";

const SpinnerCover = lazy(() => import("@/components/spinner-cover"));
const pageSize = 24;
const exampleCategories = categories.filter((c) =>
  projectExamples.some((item) => item.category === c.slug),
);
const libraries = sources.filter((source) =>
  projectExamples.some((item) => item.source === source.id),
);
function label(item: EntrySummary) {
  return item.name + " from " + sourceById.get(item.source)!.name;
}

export default function ProjectBuilder() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const split = sharedSplit(params);
  const draft = useStore(projectDraft);
  const {
    items,
    missing,
    linked,
    local,
    additions: incoming,
  } = builderProject(params.get("pick"), draft);
  const skipped = missing + (Number(location.state?.skipped) || 0);
  const [check, setCheck] = useState<PackageCheck>();
  const [filter, setFilter] = useState("");
  function changeCheck(next?: PackageCheck) {
    setCheck(next);
    setFilter("");
    setLimit(pageSize);
  }
  const [source, setSource] = useState("");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<{ items: EntrySummary[]; start: number }>();
  const [scope, setScope] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const saved = useStore(favorites);
  const shortlist = useStore(draftSelection);
  const projects = useStore(collections);
  const [undo, setUndo] = useState<{ previous: EntrySummary[]; after: string; linked: boolean }>();
  const canUndo = undo && linked === undo.linked && undo.after === projectPath(items);
  const summary = useRef<HTMLElement>(null);
  const [offscreen, setOffscreen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOffscreen(!entry.isIntersecting && entry.boundingClientRect.bottom < 72);
      },
      { rootMargin: "-72px 0px 0px" },
    );
    observer.observe(summary.current!);
    return () => observer.disconnect();
  }, []);
  const picked = new Set(items.map((item) => item.id));
  const pool = query.trim() ? searchEntries(query, Number.MAX_SAFE_INTEGER) : projectExamples;
  const collection = projects.find((c) => scope === "collection:" + c.id);
  const ids =
    scope === "saved"
      ? [...saved].reverse()
      : scope === "shortlist"
        ? shortlist
        : scope === "selected"
          ? items.map((item) => item.id)
          : scope.startsWith("collection:")
            ? (collection?.ids ?? [])
            : undefined;
  const results = projectResults(pool, source, ids ? "" : scope, ids);
  const shown =
    check && filter ? results.filter((item) => exampleStatus(item, check) === filter) : results;
  const compatible = ids ? projectResults(projectExamples, "", "", ids).length : 0;
  const visible = shown.slice(0, limit);
  const additions = shown.filter((item) => !picked.has(item.id));
  const link = useCompactLink(
    new URL(projectPath(items).slice(1), new URL(import.meta.env.BASE_URL, window.location.origin))
      .href,
  );

  function apply(next: EntrySummary[]) {
    if (linked)
      void navigate(next.length ? projectPath(next) : "/builder?pick=", {
        replace: true,
        state: { keepScroll: true },
      });
    else projectDraft.replace(next.map((item) => item.id));
  }
  function update(next: EntrySummary[]) {
    setUndo({ previous: items, after: projectPath(next), linked });
    apply(next);
  }
  function merge() {
    const next = [...local, ...incoming];
    setUndo({ previous: local, after: projectPath(next), linked: false });
    projectDraft.replace(next.map((item) => item.id));
    void navigate("/builder", { state: { keepScroll: true } });
  }
  function toggle(item: EntrySummary) {
    update(picked.has(item.id) ? items.filter((e) => e.id !== item.id) : [...items, item]);
  }

  return (
    <div className="@container space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-96">
          <h1 className="text-3xl font-semibold tracking-tight">Project builder</h1>
          <p className="mt-1.5 text-sm text-muted-fg">
            Choose examples for a React project with TypeScript, Vite and Tailwind CSS.
          </p>
        </div>
        <CheckProject active={!!check} onCheck={changeCheck} />
      </header>
      {check && (
        <PackageFilter
          check={check}
          filter={filter}
          total={projectExamples.length}
          matches={projectExamples.filter((item) => exampleStatus(item, check) === "match").length}
          onFilter={(value) => {
            setFilter(value);
            setLimit(pageSize);
          }}
          onClear={() => changeCheck()}
        />
      )}
      {linked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-panel p-4 text-sm">
          <p className="min-w-0 flex-1 basis-60 text-muted-fg">
            You’re editing a linked selection.{" "}
            {local.length
              ? incoming.length
                ? "Only new examples will be added to the end of your draft."
                : items.length
                  ? "Your draft already contains these examples."
                  : "Your saved draft is unchanged."
              : items.length
                ? "Save it as a draft to resume in this browser."
                : "Choose examples to create a project."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link className="vault-control" to="/builder">
              Open draft ({local.length})
            </Link>
            {incoming.length > 0 && (
              <button type="button" className="vault-control" onClick={merge}>
                {local.length ? "Add " + incoming.length + " to draft" : "Save as draft"}
              </button>
            )}
          </div>
        </div>
      )}
      {linked && params.has("split") && !split && (
        <p role="status" className="text-sm text-warning-text">
          Couldn’t open the shared split. You can still use the available examples below.
        </p>
      )}
      {skipped > 0 && (
        <p role="status" className="rounded-lg border border-border p-3 text-sm text-warning-text">
          Skipped {skipped} {skipped === 1 ? "item" : "items"} without a standalone example. Your
          original selection is unchanged.
        </p>
      )}
      <div className="grid items-start gap-5 @min-[800px]:grid-cols-[minmax(0,1.5fr)_minmax(21rem,1fr)]">
        <section className="min-w-0 space-y-3 @min-[800px]:order-first">
          <div className="flex flex-wrap gap-2">
            <label className="flex h-10 min-w-0 flex-1 basis-48 items-center gap-2 rounded-lg border border-border bg-panel px-3 focus-within:border-ring">
              <Search size={16} className="shrink-0 text-muted-fg" />
              <input
                type="search"
                value={query}
                placeholder="Search examples"
                aria-label="Search project examples"
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(pageSize);
                }}
                className="w-full min-w-0 bg-transparent text-base outline-none sm:text-sm"
              />
            </label>
            <Select
              value={scope}
              aria-label="Filter project examples"
              className="h-10 min-w-0 max-w-full flex-1 basis-36 @min-[550px]:max-w-44"
              onChange={(e) => {
                setScope(e.target.value);
                setLimit(pageSize);
              }}
            >
              <option value="">All examples</option>
              <optgroup label="My library">
                <option value="selected">Selected ({items.length})</option>
                <option value="saved">Saved ({saved.length})</option>
                <option value="shortlist">Shortlist ({shortlist.length})</option>
              </optgroup>
              {(projects.length > 0 || scope.startsWith("collection:")) && (
                <optgroup label="Collections">
                  {scope.startsWith("collection:") && !collection && (
                    <option disabled value={scope}>
                      Unavailable collection
                    </option>
                  )}
                  {projects.map((c) => (
                    <option key={c.id} value={"collection:" + c.id}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Category">
                {exampleCategories.map((c) => (
                  <option value={c.slug} key={c.slug}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
            </Select>
            <Select
              value={source}
              aria-label="Project library"
              className="h-10 min-w-0 max-w-full flex-1 basis-36 @min-[550px]:max-w-44"
              onChange={(e) => {
                setSource(e.target.value);
                setLimit(pageSize);
              }}
            >
              <option value="">All libraries</option>
              {libraries.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>
          {ids && compatible < ids.length && (
            <p className="text-xs leading-relaxed text-muted-fg" role="status">
              {compatible} of {ids.length} have standalone examples. The original list stays
              unchanged.
            </p>
          )}
          <div className="flex min-h-9 items-center justify-between text-sm">
            <h2 className="font-semibold" aria-live="polite">
              Examples ({shown.length})
            </h2>
            {!!shown.length && (
              <button
                type="button"
                className="vault-control"
                disabled={!additions.length}
                onClick={() => update([...items, ...additions])}
              >
                {additions.length ? "Add all (" + additions.length + ")" : "All added"}
              </button>
            )}
          </div>
          {!shown.length && (
            <div className="py-10 text-center text-sm text-muted-fg">
              No matching examples.
              <button
                className="vault-control ml-2"
                type="button"
                onClick={() => {
                  setSource("");
                  setScope("");
                  setLimit(pageSize);
                  setQuery("");
                  setFilter("");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <ul className="grid gap-2">
            {visible.map((item, index) => (
              <li
                key={item.id}
                className="flex min-w-0 items-center gap-1 rounded-xl border border-border bg-panel pr-2 has-checked:border-accent-text has-checked:bg-accent-soft"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 p-3">
                  <input
                    type="checkbox"
                    className="size-4 shrink-0 accent-accent-solid"
                    checked={picked.has(item.id)}
                    aria-label={
                      check
                        ? label(item) + " · " + packageLabels[exampleStatus(item, check)]
                        : label(item)
                    }
                    onChange={() => toggle(item)}
                  />
                  {item.source === "loadingdev" && (
                    <Suspense
                      fallback={<span className="h-12 w-[86px] shrink-0 max-[420px]:hidden" />}
                    >
                      <SpinnerCover compact id={item.id} />
                    </Suspense>
                  )}
                  {item.thumbnail && (
                    <img
                      loading="lazy"
                      src={import.meta.env.BASE_URL + "covers/" + item.id + ".webp"}
                      width="86"
                      height="48"
                      alt=""
                      className="h-12 w-[86px] rounded-md object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 max-[420px]:hidden"
                    />
                  )}
                  <span className="grid min-w-0 gap-1">
                    <span className="text-sm font-semibold [overflow-wrap:anywhere]">
                      {item.name}
                    </span>
                    <SourceBadge source={item.source} />
                    {check && (
                      <span
                        className={
                          exampleStatus(item, check) === "match"
                            ? "text-xs text-accent-text"
                            : "text-xs text-muted-fg"
                        }
                      >
                        {packageLabels[exampleStatus(item, check)]}
                      </span>
                    )}
                  </span>
                </label>
                <button
                  type="button"
                  className="vault-icon"
                  aria-label={"Preview " + label(item)}
                  aria-haspopup="dialog"
                  title="Preview"
                  onClick={() => setPreview({ items: shown, start: index })}
                >
                  <Eye size={16} />
                </button>
              </li>
            ))}
          </ul>
          {visible.length < shown.length && (
            <button
              type="button"
              className="vault-control w-full"
              onClick={() => setLimit((value) => value + pageSize)}
            >
              Show {Math.min(shown.length - visible.length, pageSize)} more (
              {shown.length - visible.length} left)
            </button>
          )}
          {preview && (
            <QuickView
              {...preview}
              builder={{ picked, linked, toggle }}
              onClose={() => setPreview(undefined)}
            />
          )}
          {offscreen && items.length > 0 && (
            <div className="sticky bottom-3 flex justify-center @min-[800px]:hidden">
              <button
                type="button"
                className="vault-control shadow-md"
                onClick={() => {
                  summary.current?.focus({ preventScroll: true });
                  summary.current?.scrollIntoView({ block: "start" });
                }}
              >
                <ChevronUp size={15} /> Review project ({items.length})
              </button>
            </div>
          )}
        </section>
        <section
          ref={summary}
          aria-label={linked ? "Linked project" : "Project draft"}
          tabIndex={-1}
          className="min-w-0 scroll-mt-20 space-y-4 rounded-2xl border border-border bg-panel p-4 order-first @min-[800px]:order-none @min-[800px]:sticky @min-[800px]:top-24 sm:p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <FolderCode size={18} className="text-accent-text" />
            <h2 className="mr-auto font-semibold" aria-live="polite">
              {linked ? "Linked project" : "Your draft"} ({items.length})
            </h2>
            {!!items.length && (
              <button type="button" className="vault-control" onClick={() => update([])}>
                Clear
              </button>
            )}
            {canUndo && (
              <button
                type="button"
                className="vault-control"
                onClick={() => {
                  apply(undo.previous);
                  setUndo(undefined);
                }}
              >
                Undo
              </button>
            )}
          </div>
          {!linked && (
            <p
              className={
                projectDraft.isTemporary() ? "text-xs text-warning-text" : "text-xs text-muted-fg"
              }
              role="status"
            >
              {projectDraft.isTemporary()
                ? "Storage unavailable. Copy a link before reloading."
                : "Changes save automatically in this browser."}
            </p>
          )}
          {items.length ? (
            <ol className="max-h-[min(36dvh,23rem)] divide-y divide-border overflow-y-auto overscroll-contain border-y border-border">
              {items.map((item, i) => (
                <li key={item.id} className="flex items-center gap-1 py-2">
                  <div className="mr-auto min-w-0">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <SourceBadge source={item.source} />
                  </div>
                  <button
                    type="button"
                    className="vault-icon disabled:opacity-30"
                    disabled={!i}
                    aria-label={"Move " + label(item) + " up"}
                    onClick={() => update(moveExample(items, i, -1))}
                  >
                    <ChevronUp size={16} />
                  </button>
                  <button
                    type="button"
                    className="vault-icon disabled:opacity-30"
                    disabled={i === items.length - 1}
                    aria-label={"Move " + label(item) + " down"}
                    onClick={() => update(moveExample(items, i, 1))}
                  >
                    <ChevronDown size={16} />
                  </button>
                  <button
                    type="button"
                    className="vault-icon"
                    aria-label={"Remove " + label(item)}
                    onClick={() => toggle(item)}
                  >
                    <X size={15} />
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm leading-relaxed text-muted-fg">
              Select an example to start. Each one gets an editable TSX file in your ZIP.
            </p>
          )}
          <div className="grid gap-2">
            <ProjectButton primary items={items} />
            <ProjectPackages items={items} check={check} />
            <WorkspaceButton
              check={check}
              key={params.get("split")}
              items={items}
              initial={split}
              onDismiss={() => {
                const next = new URLSearchParams(params);
                next.delete("split");
                summary.current?.focus();
                setParams(next, { replace: true, state: { keepScroll: true } });
              }}
            />
            {!!items.length && (
              <>
                <EditCollection initialIds={items.map((item) => item.id)} variant="outline" />
                <div className="flex items-center gap-2">
                  <CopyButton
                    key={link}
                    label="Copy project link"
                    text={link}
                    showLabel
                    className="flex-1"
                  />
                  <PhoneLink url={link} />
                </div>
              </>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-fg">
            {items.length > 6 && "Includes search and loads six examples at a time. "}Unzip and run{" "}
            <code>npm install</code>, then <code>npm run dev</code>. Links include the selected
            examples in order. {items.length > 0 && "Open Packages for a components-only ZIP."}
          </p>
        </section>
      </div>
    </div>
  );
}
