import { iconUrl } from "@/lib/icon-svg";
import { lazy, Suspense, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  Play,
  Eye,
  Columns2,
  ListChecks,
  FileArchive,
} from "lucide-react";
import { stackLabel } from "@/lib/browse";
import { findLibraries, stacks, type Library } from "@/lib/libraries";
import { QuickView } from "@/components/quick-view";
import { Select } from "@/components/ui/input";
import type { Source, EntrySummary } from "@/data";
import { EmptyState } from "@/components/empty-state";
import { CodeBlock } from "@/components/code-block";
import { LicenseBadge } from "@/components/license-badge";
import { SourceBadge } from "@/components/source-badge";

const SpinnerCover = lazy(() => import("@/components/spinner-cover"));

function LibraryCover({ entry, large }: { entry: EntrySummary; large: boolean }) {
  const [failed, setFailed] = useState(false);
  const icon = entry.source === "itshover";
  if (entry.source === "loadingdev")
    return (
      <Suspense fallback={null}>
        <SpinnerCover id={entry.id} tile={large ? 46 : 26} />
      </Suspense>
    );
  if (failed || (!icon && !entry.thumbnail))
    return (
      <span className="grid size-full place-items-center px-2 text-xs font-medium [overflow-wrap:anywhere]">
        {entry.name}
      </span>
    );
  const src = icon
    ? iconUrl(entry.id.slice("itshover-".length), import.meta.env.BASE_URL)
    : import.meta.env.BASE_URL + "covers/" + entry.id + ".webp";
  return (
    <img
      className={
        icon
          ? "m-auto size-1/2 object-contain dark:invert"
          : "size-full object-contain bg-[#101114]"
      }
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function LibraryCard({
  item,
  projectsOnly,
  onPreview,
}: {
  item: Library;
  projectsOnly: boolean;
  onPreview: (items: EntrySummary[], i: number) => void;
}) {
  const { source, count, live, projects } = item;
  const examples = projectsOnly ? projects : item.examples;
  const to = "/source/" + source.id;
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-border bg-panel">
      {examples.length > 0 && (
        <div
          className={
            examples.length === 1
              ? "grid aspect-[2.75] bg-bg"
              : examples.length === 2
                ? "grid aspect-[2.75] grid-cols-2 gap-1 bg-bg"
                : "grid aspect-[2.75] grid-cols-[2fr_1fr] grid-rows-2 gap-1 bg-bg"
          }
        >
          {examples.slice(0, 3).map((entry, i) => (
            <button
              key={entry.id}
              type="button"
              aria-haspopup="dialog"
              onClick={() => onPreview(examples, i)}
              title={"Quick view — " + entry.name}
              aria-label={"Quick view — " + entry.name + " from " + source.name}
              className={
                "group relative min-h-0 cursor-pointer overflow-hidden focus-visible:-outline-offset-2 " +
                (i === 0 && examples.length > 2 ? "row-span-2" : "")
              }
            >
              <LibraryCover entry={entry} large={i === 0} />
              <span className="absolute inset-0 hidden place-content-center bg-black/40 text-white group-hover:grid group-focus-visible:grid">
                <Eye size={18} />
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <Link to={projectsOnly ? to + "?zip=1" : to} className="group block flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="min-w-0">
              <SourceBadge
                source={source.id}
                className="max-w-full text-base font-semibold text-fg group-hover:text-accent-text"
              />
            </h2>
            <ArrowUpRight size={17} className="shrink-0 text-muted-fg group-hover:text-fg" />
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-fg">{source.tagline}</p>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[.8125rem]">
          <Link to={to} className="font-medium text-muted-fg hover:text-fg">
            {count} {count === 1 ? "component" : "components"}
          </Link>
          {live > 0 ? (
            <Link
              to={to + "?live=1"}
              aria-label={"Browse live previews from " + source.name}
              className="inline-flex items-center gap-1.5 font-medium text-accent-text hover:underline"
            >
              <Play size={13} />
              {live} live
            </Link>
          ) : (
            <LicenseBadge license={source.license} />
          )}
          {projects.length > 0 && (
            <Link
              to={to + "?zip=1"}
              className="inline-flex items-center gap-1.5 font-medium text-accent-text hover:underline"
              aria-label={
                "Browse " +
                projects.length +
                " project " +
                (projects.length === 1 ? "ZIP" : "ZIPs") +
                " from " +
                source.name
              }
            >
              <FileArchive size={14} />
              {projects.length} {projects.length === 1 ? "ZIP" : "ZIPs"}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function Libraries() {
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<{ items: EntrySummary[]; start: number }>();
  const results = findLibraries(params);
  const mode = params.get("mode") ?? "";
  const projects = results.reduce((sum, item) => sum + item.projects.length, 0);
  const total = results.reduce((sum, item) => sum + item.count, 0);
  const previews = results.reduce((sum, item) => sum + item.live, 0);
  function set(key: string, value: string) {
    // A previous navigation may still be rendering when two filters change together.
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">Libraries</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/libraries/match" className="vault-control">
              <ListChecks size={16} /> Match libraries
            </Link>
            <Link to="/libraries/compare" className="vault-control">
              <Columns2 size={16} />
              Compare libraries
            </Link>
          </div>
        </div>
        <p role="status" className="mt-1.5 text-sm leading-relaxed text-muted-fg">
          {results.length} {results.length === 1 ? "library" : "libraries"} ·{" "}
          {mode !== "zip" && (
            <>
              {total.toLocaleString("en-US")} {total === 1 ? "component" : "components"} ·{" "}
              {previews} live {previews === 1 ? "preview" : "previews"}
            </>
          )}
          {(projects > 0 || mode === "zip") && (
            <span>
              {mode === "zip" ? "" : " · "}
              {projects} project {projects === 1 ? "ZIP" : "ZIPs"}
            </span>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Preview availability"
          className="flex flex-wrap items-center gap-0.5 rounded-[10px] border border-border p-1"
        >
          {[
            ["", "All"],
            ["live", "Live"],
            ["zip", "Project ZIP"],
            ["docs", "Install only"],
          ].map(([key, name]) => (
            <button
              type="button"
              key={key}
              aria-pressed={mode === key}
              className="h-8 cursor-pointer rounded-md px-1.5 text-xs sm:text-[.8125rem] font-medium text-muted-fg hover:text-fg aria-pressed:bg-muted aria-pressed:text-fg sm:px-3.5"
              onClick={() => set("mode", key)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 max-w-full items-center gap-3 max-sm:w-full max-sm:justify-between">
          <Select
            aria-label="Library stack"
            className="min-w-0 max-w-full text-[.8125rem] font-medium"
            value={params.get("stack") ?? ""}
            onChange={(e) => set("stack", e.target.value)}
          >
            <option value="">All stacks</option>
            {stacks.map((s) => (
              <option value={s} key={s}>
                {stackLabel(s)}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Sort libraries"
            className="min-w-0 max-w-full text-[.8125rem] font-medium"
            value={params.get("sort") ?? ""}
            onChange={(e) => set("sort", e.target.value)}
          >
            <option value="">Featured</option>
            <option value="name">Name A–Z</option>
            <option value="count">Most components</option>
            <option value="live">Most demos</option>
            <option value="zip">Most ZIPs</option>
          </Select>
        </div>
      </div>
      {!results.length ? (
        <EmptyState
          title="No matching libraries"
          description="Try another library name or change the technology and preview filters."
          action={
            <button type="button" className="vault-control" onClick={() => setParams({})}>
              Clear search and filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-5">
          {results.map((item) => (
            <LibraryCard
              key={item.source.id}
              item={item}
              projectsOnly={mode === "zip"}
              onPreview={(items, start) => setView({ items, start })}
            />
          ))}
        </div>
      )}
      {view && <QuickView {...view} onClose={() => setView(undefined)} />}
    </div>
  );
}

export function SourceInfo({ source }: { source: Source }) {
  return (
    <details className="nav-group rounded-xl border border-border bg-panel p-4 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-3 font-medium">
        <ChevronDown className="group-chevron" size={16} />
        About this library
        <LicenseBadge license={source.license} />
      </summary>
      <div className="mt-4 grid max-w-3xl gap-3 text-muted-fg">
        <p>{source.description}</p>
        <p>{source.stack.map(stackLabel).join(" · ")}</p>
        {source.install && (
          <>
            <h2 className="text-fg">{source.installLabel ?? "Install"}</h2>
            <CodeBlock code={source.install} />
          </>
        )}
        {source.notes && <p>{source.notes}</p>}
        <a
          className="inline-flex items-center gap-1 text-accent-text"
          href={source.url}
          target="_blank"
          rel="noreferrer"
        >
          Visit {source.name}
          <ArrowUpRight size={15} />
        </a>
      </div>
    </details>
  );
}
