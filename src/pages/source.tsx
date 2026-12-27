import { useSearchParams, Link } from "react-router-dom";
import { ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import { sourcesWithCounts } from "@/lib/registry";
import type { Source } from "@/data";
import { EmptyState } from "@/components/empty-state";
import { CodeBlock } from "@/components/code-block";
import { LicenseBadge } from "@/components/license-badge";
import { SourceBadge } from "@/components/source-badge";

const libraries = sourcesWithCounts().sort((a, b) => a.name.localeCompare(b.name));
export function Libraries() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q")?.trim().toLowerCase() ?? "";
  const results = libraries.filter((s) =>
    [s.id, s.name, s.tagline, ...s.stack].join(" ").toLowerCase().includes(q),
  );
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Libraries</h1>
        <p role="status" className="mt-1.5 text-sm text-muted-fg">
          {results.length} {results.length === 1 ? "library" : "libraries"}
        </p>
      </div>
      {results.length === 0 ? (
        <EmptyState
          title="No matching libraries"
          description="Try the library name or a technology it uses."
          action={
            <button type="button" className="vault-control" onClick={() => setParams({})}>
              Clear search
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((s) => (
            <Link
              to={"/source/" + s.id}
              key={s.id}
              className="rounded-xl border border-border bg-panel p-5 hover:border-faint-fg"
            >
              <div className="flex items-center justify-between gap-2">
                <SourceBadge source={s.id} className="text-base font-semibold text-fg" />
                <ChevronRight size={16} className="text-faint-fg" />
              </div>
              <p className="mt-2 text-sm text-muted-fg">{s.tagline}</p>
              <p className="mt-4 text-xs text-faint-fg">
                {s.count} {s.count === 1 ? "component" : "components"}
              </p>
            </Link>
          ))}
        </div>
      )}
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
        <p>{source.stack.join(" · ")}</p>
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
