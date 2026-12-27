import { Link } from "react-router-dom";
import { ArrowUpRight, Play, Terminal } from "lucide-react";
import type { EntrySummary } from "@/data";
import { categoryBySlug, sourceById } from "@/lib/registry";
import { SourceBadge } from "./source-badge";
import { CollectionButton } from "./collection-button";
import { StarButton } from "./star-button";
import { CopyButton } from "./copy-button";
import { cn } from "@/lib/utils";

export function EntryCard({ entry, list = false }: { entry: EntrySummary; list?: boolean }) {
  const category = categoryBySlug.get(entry.category);
  const label = entry.name + " from " + sourceById.get(entry.source)?.name;
  const art = entry.thumbnail && !list;
  return (
    <article className={cn("entry-card min-w-0", list && "entry-row")}>
      {art ? (
        <img
          src={import.meta.env.BASE_URL + "covers/" + entry.id + ".webp"}
          width="840"
          height="456"
          loading={entry.cover && entry.cover <= 6 ? "eager" : "lazy"}
          alt=""
          className="entry-cover"
        />
      ) : (
        !list && (
          <div className="flex flex-1 flex-col items-start gap-4 border-b border-border p-5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-fg">
              {entry.previewKey ? (
                <>
                  <Play size={14} className="text-accent-text" />
                  Live preview
                </>
              ) : (
                <>
                  <Terminal size={15} />
                  Install & docs
                </>
              )}
            </span>
            <p className="line-clamp-4 text-sm leading-relaxed text-muted-fg">
              {entry.description}
            </p>
          </div>
        )
      )}
      <div className="entry-footer mt-auto">
        <div className="min-w-0 flex-1">
          <h2 className="text-[.9375rem] font-semibold tracking-[-.02em]">
            <Link
              to={"/component/" + entry.id}
              state={{ fromCatalog: true }}
              className="entry-link"
              title={label}
              aria-label={label}
            >
              <span className="line-clamp-2 [overflow-wrap:anywhere]">{entry.name}</span>
              {art && (
                <span className="entry-open" aria-hidden>
                  <ArrowUpRight size={16} />
                </span>
              )}
            </Link>
          </h2>
          <div className="entry-meta mt-1 flex min-w-0 items-center gap-1.5 text-xs text-muted-fg">
            <SourceBadge
              source={entry.source}
              className="max-w-[70%] shrink-0 truncate text-xs font-normal"
            />
            <span aria-hidden className="text-faint-fg">
              ·
            </span>
            <span className="truncate">{category?.name}</span>
          </div>
        </div>
        {list && (
          <>
            <p className="hidden min-w-0 flex-[1.5] truncate text-sm text-muted-fg xl:block">
              {entry.description}
            </p>
            <span className="hidden items-center gap-1.5 text-xs text-muted-fg sm:flex">
              {entry.previewKey ? (
                <>
                  <Play className="text-accent-text" size={13} />
                  Live preview
                </>
              ) : (
                <>
                  <Terminal size={14} />
                  Install & docs
                </>
              )}
            </span>
          </>
        )}
        <div className="relative flex shrink-0 items-center">
          <CopyButton entries={[entry]} label={"Copy install command for " + label} />
          <CollectionButton entry={entry} />
          <StarButton id={entry.id} />
        </div>
      </div>
    </article>
  );
}
