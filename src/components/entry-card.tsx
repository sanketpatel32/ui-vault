import type { Collection } from "@/lib/store";
import { CollectionNote } from "./collection-note";
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Play, Terminal, Check } from "lucide-react";
import type { EntrySummary } from "@/data";
import { categoryBySlug, sourceById } from "@/lib/registry";
import { SourceBadge } from "./source-badge";
import { CollectionButton } from "./collection-button";
import { StarButton } from "./star-button";
import { CopyButton } from "./copy-button";
import { ProjectDownload } from "./project-download";
import { PreviewFrame } from "./preview-frame";
import { iconUrl } from "@/lib/icon-svg";
import { cn } from "@/lib/utils";

// The static cover stays in place while the optional replay loads or if it is offline.
const LoaderReplay = lazy(() =>
  import("./generative-indicator").catch(() => ({ default: () => null })),
);
const SpinnerCover = lazy(() => import("./spinner-cover"));

export function EntryCard({
  entry,
  project,
  list = false,
  live = false,
  onView,
  selected,
  onSelect,
}: {
  entry: EntrySummary;
  project?: Collection;
  list?: boolean;
  live?: boolean;
  onView: () => void;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const category = categoryBySlug.get(entry.category);
  const [failedImage, setFailedImage] = useState<string>();
  const [replaying, setReplaying] = useState(false);
  const canReplay =
    entry.source === "genloaders" &&
    entry.previewKey &&
    entry.thumbnail &&
    !onSelect &&
    failedImage !== entry.id;
  const startReplay = () => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setReplaying(true);
  };
  const label = entry.name + " from " + sourceById.get(entry.source)?.name;
  const download =
    !onSelect && entry.tags.includes("project-zip") ? (
      <ProjectDownload ids={[entry.id]} cardLabel={label} />
    ) : null;
  const quick = "Quick view — " + label;
  const mark = (
    <span
      aria-hidden
      className={cn(
        "grid size-6 place-items-center rounded-md border shadow-sm",
        selected
          ? "border-accent-solid bg-accent-solid text-accent-fg"
          : "border-muted-fg bg-panel",
      )}
    >
      {selected && <Check size={16} />}
    </span>
  );
  const status = entry.previewKey ? (
    <>
      <Play size={14} className="text-accent-text" />
      Live preview
    </>
  ) : (
    <>
      <Terminal size={15} />
      Install & docs
    </>
  );
  return (
    <article
      className={cn(
        "entry-card min-w-0",
        list && "entry-row",
        selected && "ring-2 ring-accent-solid z-[2]",
      )}
    >
      {!list && !live && (
        <button
          type="button"
          className="entry-preview @container"
          {...(canReplay
            ? {
                onPointerEnter: (e) => {
                  if (
                    e.pointerType === "mouse" &&
                    window.matchMedia("(hover: hover) and (pointer: fine)").matches
                  )
                    startReplay();
                },
                onPointerLeave: () => setReplaying(false),
                onFocus: (e) => {
                  if (e.currentTarget.matches(":focus-visible")) startReplay();
                },
                onBlur: () => setReplaying(false),
                onKeyDown: (e) => {
                  if (e.key === "Escape") setReplaying(false);
                },
              }
            : {})}
          aria-haspopup={onSelect ? undefined : "dialog"}
          aria-pressed={selected}
          aria-label={onSelect ? "Select " + label : quick}
          onClick={onSelect ?? onView}
        >
          {entry.source === "itshover" && entry.previewKey && failedImage !== entry.id ? (
            <span className="grid aspect-[840/456] w-full place-items-center">
              <img
                alt=""
                className="size-14 dark:invert"
                width="56"
                height="56"
                loading="lazy"
                onError={() => setFailedImage(entry.id)}
                src={iconUrl(entry.id.slice("itshover-".length), import.meta.env.BASE_URL)}
              />
            </span>
          ) : entry.source === "loadingdev" && entry.previewKey ? (
            <Suspense fallback={<span className="block aspect-[840/456] w-full" />}>
              <SpinnerCover id={entry.id} />
            </Suspense>
          ) : entry.thumbnail && failedImage !== entry.id ? (
            <img
              src={import.meta.env.BASE_URL + "covers/" + entry.id + ".webp"}
              width="840"
              height="456"
              loading={entry.cover && entry.cover <= 6 ? "eager" : "lazy"}
              onError={() => setFailedImage(entry.id)}
              alt=""
              className="entry-cover"
            />
          ) : (
            <span className="flex flex-col items-start gap-4 p-5 text-left">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-fg">
                {status}
              </span>
              <span className="line-clamp-4 text-sm leading-relaxed text-muted-fg">
                {entry.description}
              </span>
            </span>
          )}
          {canReplay && replaying && (
            <Suspense fallback={null}>
              <LoaderReplay key={entry.id} id={entry.id} name={entry.name} />
            </Suspense>
          )}
          {onSelect ? (
            <span className="absolute top-3 right-3">{mark}</span>
          ) : (
            <span aria-hidden className="entry-open">
              <Eye size={16} />
              <span>Quick view</span>
            </span>
          )}
        </button>
      )}
      {download && !list && !live && (
        <div className="absolute left-2.5 top-2.5 z-[2] max-w-[calc(100%-1.25rem)] rounded-lg bg-panel [&_p]:p-2">
          {download}
        </div>
      )}
      <div className="entry-footer">
        {(list || live) && onSelect && (
          <button
            className="vault-icon relative z-10"
            type="button"
            aria-pressed={selected}
            aria-label={"Select " + label}
            onClick={onSelect}
          >
            {mark}
          </button>
        )}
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
            </Link>
          </h2>
          <div className="entry-meta mt-1 flex min-w-0 items-center gap-1.5 text-xs text-muted-fg">
            <SourceBadge
              source={entry.source}
              className="max-w-full shrink-0 truncate text-xs font-normal @min-[19rem]:max-w-[70%]"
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
            <div className="relative hidden items-center gap-1.5 text-xs text-muted-fg sm:flex">
              {download ?? status}
            </div>
          </>
        )}
        <div className="relative flex shrink-0 items-center">
          {(list || (onSelect && !live)) && (
            <button
              className="vault-icon"
              type="button"
              aria-haspopup="dialog"
              aria-label={quick}
              title="Quick view"
              onClick={onView}
            >
              <Eye size={16} />
            </button>
          )}
          {!onSelect && (
            <>
              <CopyButton entries={[entry]} label={"Copy install command for " + label} />
              <CollectionButton entry={entry} />
              <StarButton id={entry.id} />
            </>
          )}
        </div>
      </div>
      {live && entry.previewKey && (
        <PreviewFrame name={entry.name} previewKey={entry.previewKey} inline />
      )}
      {project && <CollectionNote key={project.id} project={project} entry={entry} />}
    </article>
  );
}
