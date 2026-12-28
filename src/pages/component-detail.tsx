import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Palette, Terminal } from "lucide-react";
import {
  categoryBySlug,
  entryById,
  relatedEntries,
  sourceById,
  useFullEntry,
} from "@/lib/registry";
import { recents } from "@/lib/store";
import { SourceBadge } from "@/components/source-badge";
import { LicenseBadge } from "@/components/license-badge";
import { Alternatives } from "@/components/alternatives";
import { CollectionButton } from "@/components/collection-button";
import { ShortlistButton } from "@/components/shortlist-button";
import { StarButton } from "@/components/star-button";
import { NoPreview } from "@/components/quick-view";
import { codeRequest } from "@/lib/code-link";
import { PreviewFrame } from "@/components/preview-frame";
import { CodeBlock } from "@/components/code-block";
import { isIndicator } from "@/lib/loading-lab";
import { ProjectButton, ProjectToggle } from "@/components/project-button";
import { EntryGrid } from "@/components/entry-grid";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export function ComponentDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const summary = entryById.get(id);
  const { entry, failed } = useFullEntry(summary);
  useEffect(() => {
    if (summary) recents.push(summary.id);
  }, [summary]);
  if (!summary)
    return (
      <EmptyState
        title="Unknown component"
        description="This component isn’t in the library."
        action={
          <Link className="vault-control" to="/">
            Explore components
          </Link>
        }
      />
    );
  const source = sourceById.get(summary.source)!;
  const category = categoryBySlug.get(summary.category)!;
  const related = relatedEntries(summary);
  const install = (
    <section className="min-w-0 space-y-4 rounded-2xl border border-border bg-panel p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
        <Terminal size={18} />
        Install
      </h2>
      {entry?.install ? (
        <CodeBlock code={entry.install} />
      ) : failed || entry ? (
        <p role="alert" className="text-sm text-muted-fg">
          Couldn’t load this command.{" "}
          <button
            type="button"
            className="cursor-pointer text-accent-text"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </p>
      ) : (
        <p role="status" className="text-sm text-muted-fg">
          Loading install command…
        </p>
      )}
      {entry && (
        <Button asChild size="md" className="w-full">
          <a href={entry.sourceUrl} target="_blank" rel="noreferrer">
            Open at {source.name}
            <ArrowUpRight size={15} />
          </a>
        </Button>
      )}
      {summary.tags.includes("project-zip") && (
        <div className="grid gap-2 border-t border-border pt-4">
          <ProjectButton items={[summary]} />
          <p className="text-xs leading-relaxed text-muted-fg">
            {isIndicator(summary) || summary.source === "amicro"
              ? "This ZIP uses the original settings. Choose ZIP inside the preview to keep your edits."
              : "Run the demo locally with React, TypeScript, Vite and Tailwind CSS. Includes setup instructions."}
          </p>
        </div>
      )}
    </section>
  );
  const about = (
    <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight">Library</h2>
        {summary.thumbnail && (
          <Link to={"/colors?cover=" + summary.id} className="vault-control">
            <Palette size={15} />
            Pick colors
          </Link>
        )}
      </div>
      <Link
        to={"/source/" + source.id}
        className="inline-flex items-center gap-2 text-sm text-muted-fg hover:text-accent-text"
      >
        <SourceBadge source={summary.source} className="text-sm text-inherit" />{" "}
        <ArrowUpRight size={14} />
      </Link>
      <p className="text-sm leading-relaxed text-muted-fg">{source.tagline}</p>
      {source.notes && (
        <details>
          <summary className="cursor-pointer text-sm font-medium text-muted-fg">
            Setup and license notes
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-muted-fg">{source.notes}</p>
        </details>
      )}
      <div className="flex flex-wrap gap-2">
        {summary.tags.map((tag) => (
          <Link
            key={tag}
            to={"/browse?tag=" + encodeURIComponent(tag)}
            className="rounded-md bg-muted px-2 py-1 text-xs text-muted-fg hover:text-fg"
          >
            #{tag}
          </Link>
        ))}
      </div>
    </section>
  );
  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-muted-fg">
        {location.state?.fromCatalog ? (
          <button
            type="button"
            className="flex cursor-pointer items-center gap-1 hover:text-fg"
            onClick={() => void navigate(-1)}
          >
            <ArrowLeft size={15} />
            Back
          </button>
        ) : (
          <Link to="/" className="hover:text-fg">
            Explore
          </Link>
        )}
        <span>/</span>
        <Link to={"/c/" + category.slug} className="hover:text-fg">
          {category.name}
        </Link>
      </nav>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 basis-80">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight [overflow-wrap:anywhere]">
              {summary.name}
            </h1>
            <LicenseBadge license={summary.license} />
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-fg">
            {summary.description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isIndicator(summary) && (
            <Link className="vault-control" to={"/loaders?indicator=" + summary.id}>
              Test timing <ArrowUpRight size={15} />
            </Link>
          )}
          {summary.id === "embla-thumbnail-gallery" && (
            <Link className="vault-control" to="/gallery">
              Try your images <ArrowUpRight size={15} />
            </Link>
          )}
          {(summary.source === "recharts" || summary.id === "tanstack-data-table") && (
            <Link className="vault-control" to={"/charts?type=" + summary.id}>
              Try your data
              <ArrowUpRight size={15} />
            </Link>
          )}
          <Alternatives entry={summary} />
          <ProjectToggle entry={summary} />
          <ShortlistButton entry={summary} />
          <CollectionButton entry={summary} expanded />
          <StarButton id={id} className="border border-border bg-panel" />
        </div>
      </header>
      {summary.previewKey ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <PreviewFrame
            key={summary.id + location.search}
            name={summary.name}
            previewKey={summary.previewKey}
            request={codeRequest(location.search)}
          />
          <aside className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
            {install}
            {about}
          </aside>
        </div>
      ) : (
        <div className="grid items-start gap-5 md:grid-cols-2">
          {install}
          {about}
          <div className="min-w-0 md:col-span-2">
            <NoPreview key={summary.id} entry={summary} />
          </div>
        </div>
      )}
      {related.length > 0 && (
        <section className="pt-3">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">Related components</h2>
          <EntryGrid items={related} />
        </section>
      )}
    </div>
  );
}
