import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { DemoFrame } from "@/components/demo-frame";
import { useTheme } from "@/lib/theme";
import { NotFound } from "./not-found";
import { ArrowLeft, ArrowUpRight, Bookmark, SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { StarButton } from "@/components/star-button";
import { toolById, toolGroups, tools } from "@/data/tools";
import { entryById } from "@/lib/registry";
import { searchEntries } from "@/lib/search";
import { favorites, recents, useStore } from "@/lib/store";

const filters = ["All", ...toolGroups, "Saved"];

export default function Tools() {
  const { id } = useParams();
  return id ? <Tool key={id} id={id} /> : <Directory />;
}

function Tool({ id }: { id: string }) {
  const tool = toolById.get(id);
  const entry = entryById.get(id);
  const theme = useTheme();
  const nav = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (tool && entry?.previewKey) recents.push(id);
  }, [entry, id, tool]);
  if (!tool || !entry?.previewKey) return <NotFound />;
  return (
    <div className="flex min-h-[28rem] h-[calc(100dvh-6.5rem)] flex-col gap-3 sm:h-[calc(100dvh-7.75rem)]">
      <header className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back to tools"
          className="vault-icon"
          onClick={() => (location.state?.fromTools ? void nav(-1) : void nav("/tools"))}
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="min-w-0 flex-1 text-lg font-semibold tracking-tight sm:text-2xl">
          {tool.title}
        </h1>
        <StarButton id={id} />
        <Link
          to={"/component/" + id}
          state={{ fromCatalog: true }}
          className="vault-control"
          aria-label="Component details"
          title="Component details"
        >
          <span className="hidden sm:inline">Component</span>
          <ArrowUpRight size={16} />
        </Link>
      </header>
      <DemoFrame
        name={tool.title}
        previewKey={entry.previewKey}
        forwardPaste
        theme={theme}
        className="block min-h-0 w-full flex-1 rounded-2xl border border-border"
      />
    </div>
  );
}

function Directory() {
  const [params, setParams] = useSearchParams();
  const saved = useStore(favorites);
  const filter = filters.find((f) => f.toLowerCase() === params.get("group")) ?? "All";
  const query = params.get("q")?.trim();
  const matches = query ? new Set(searchEntries(query, Infinity).map((e) => e.id)) : null;
  const candidates = tools.filter((tool) => !matches || matches.has(tool.id));
  const results = candidates.filter(
    (tool) =>
      filter === "All" || (filter === "Saved" ? saved.includes(tool.id) : filter === tool.group),
  );
  function choose(group: string) {
    const next = new URLSearchParams(params);
    if (group === "All") next.delete("group");
    else next.set("group", group.toLowerCase());
    setParams(next, { replace: true, state: { keepScroll: true } });
  }
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Tools</h1>
        <p className="mt-1.5 text-sm text-muted-fg">
          Edit images, build mockups and copy React code. Your images stay in this browser.
        </p>
      </header>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tool filters">
        {filters.map((group) => (
          <button
            type="button"
            key={group}
            onClick={() => choose(group)}
            aria-pressed={group === filter}
            className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text aria-pressed:border-accent-text/30 pointer-coarse:min-h-11"
          >
            {group === "Saved" && <Bookmark size={15} />}
            {group}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-fg" role="status">
          {results.length} {results.length === 1 ? "tool" : "tools"}
        </span>
      </div>
      {results.length ? (
        <div className="entry-grid">
          {results.map(({ title, id, detail }) => {
            const entry = entryById.get(id);
            if (!entry?.previewKey) return null;
            return (
              <article key={id} className="entry-card overflow-clip">
                <img
                  className="aspect-[840/456] w-full border-b border-border object-cover"
                  loading="lazy"
                  src={import.meta.env.BASE_URL + "covers/" + id + ".webp"}
                  alt=""
                  width="840"
                  height="456"
                />
                <div className="flex items-center gap-1 pl-4 pr-1.5 pt-1">
                  <h2 className="min-w-0 flex-1 text-base font-semibold tracking-tight">
                    <Link
                      className="entry-link inline-flex items-center gap-1.5"
                      to={"/tools/" + id}
                      state={{ fromTools: true }}
                    >
                      {title}
                      <ArrowUpRight className="shrink-0 text-muted-fg" size={15} />
                    </Link>
                  </h2>
                  <StarButton id={id} className="relative size-11" />
                </div>
                <p className="px-4 pb-4 text-sm leading-relaxed text-muted-fg">{detail}</p>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<SearchX />}
          title={filter === "Saved" && !query ? "No saved tools yet" : "No matching tools"}
          description={
            filter === "Saved" && !query
              ? "Bookmark a tool to keep it here and in Saved."
              : candidates.length
                ? "Try all groups with the same search."
                : "Try a different task or component name."
          }
          action={
            <button
              type="button"
              className="vault-control"
              onClick={() => (candidates.length ? choose("All") : setParams({}))}
            >
              {candidates.length ? "Show all groups" : "Clear search and filters"}
            </button>
          }
        />
      )}
    </div>
  );
}
