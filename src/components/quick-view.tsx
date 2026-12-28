import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Play,
  Expand,
  Shrink,
} from "lucide-react";
import type { EntrySummary } from "@/data";
import { sourceById, useFullEntry } from "@/lib/registry";
import { alternativesFor } from "@/lib/alternatives";
import { recents } from "@/lib/store";
import { Alternatives } from "./alternatives";
import { CodeBlock } from "./code-block";
import { CollectionButton } from "./collection-button";
import { LicenseBadge } from "./license-badge";
import { Modal } from "./modal";
import { PreviewFrame } from "./preview-frame";
import { SourceBadge } from "./source-badge";
import { ShortlistButton } from "@/components/shortlist-button";
import { isIndicator } from "@/lib/loading-lab";
import { ProjectButton, ProjectToggle, type BuilderSelection } from "./project-button";
import { StarButton } from "./star-button";

export function NoPreview({ entry }: { entry: EntrySummary }) {
  const options = alternativesFor(entry).filter((item) => item.previewKey);
  const [index, setIndex] = useState<number>();
  const source = sourceById.get(entry.source)!;
  return (
    <div className="space-y-3 text-sm [overflow-wrap:anywhere]">
      <p className="leading-relaxed text-muted-fg">
        No local demo for {source.name}’s {entry.name}. See the original documentation for this
        version.
      </p>
      {options.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">Live alternatives from other libraries</h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-3">
            {options.map((item, i) => {
              const library = sourceById.get(item.source)!.name;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="flex min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-border bg-panel p-2.5 text-left"
                  aria-label={"Try " + item.name + " from " + library}
                  aria-haspopup="dialog"
                  onClick={() => setIndex(i)}
                >
                  {item.thumbnail && (
                    <img
                      src={import.meta.env.BASE_URL + "covers/" + item.id + ".webp"}
                      className="w-16 rounded-md"
                      alt=""
                      width="64"
                      height="35"
                      loading="lazy"
                    />
                  )}
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block text-[.8125rem] font-semibold">{item.name}</span>
                    <SourceBadge source={item.source} className="text-xs font-normal" />
                  </span>
                  <Play size={15} className="mr-1 shrink-0 text-accent-text" />
                </button>
              );
            })}
          </div>
        </div>
      )}
      {index !== undefined && (
        <QuickView
          items={options}
          start={index}
          title={"Alternatives to " + source.name + "’s " + entry.name}
          onClose={() => setIndex(undefined)}
        />
      )}
    </div>
  );
}

export function QuickView({
  title = "Quick view",
  builder,
  items,
  start,
  onClose,
}: {
  title?: string;
  builder?: BuilderSelection;
  items: EntrySummary[];
  start: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(start);
  const [expanded, setExpanded] = useState(false);
  const expandButton = useRef<HTMLButtonElement>(null);
  const expandLabel = expanded ? "Restore quick view" : "Expand preview";
  const summary = items[index];
  const { entry, failed } = useFullEntry(summary);
  const source = sourceById.get(summary.source)!;
  useEffect(() => {
    recents.push(summary.id);
  }, [summary.id]);
  function move(delta: number) {
    const next = (index + delta + items.length) % items.length;
    if (!items[next].previewKey) setExpanded(false);
    setIndex(next);
  }
  return (
    <Modal
      title={expanded ? summary.name + " · " + source.name : title}
      onClose={onClose}
      onCancel={
        expanded
          ? (event) => {
              event.preventDefault();
              setExpanded(false);
              expandButton.current?.focus();
            }
          : undefined
      }
      className={
        expanded
          ? "h-dvh max-h-dvh w-full max-w-none flex-col rounded-none border-0 p-0 sm:p-0 [&[open]]:flex [&>div:first-child]:mb-0 [&>div:first-child]:shrink-0 [&>div:first-child]:px-4 [&>div:first-child]:py-2 [&_h2]:truncate max-sm:[&_h2]:text-sm"
          : "quick-view w-[min(96vw,55rem)] p-4 sm:p-5 max-[370px]:px-2.5 max-[370px]:[&>div:first-child]:gap-1 max-[370px]:[&_h2]:text-sm"
      }
      onKeyDown={(e) => {
        if (
          e.altKey ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.defaultPrevented ||
          !(e.target instanceof HTMLElement) ||
          e.target.closest("dialog") !== e.currentTarget ||
          e.target.closest("input,textarea,select,pre,[contenteditable]")
        )
          return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      actions={
        (summary.previewKey || items.length > 1) && (
          <div className="ml-auto flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-fg">
            {summary.previewKey && (
              <button
                ref={expandButton}
                type="button"
                className="vault-icon sm:w-auto sm:px-2"
                aria-label={expandLabel}
                title={expandLabel}
                aria-pressed={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? <Shrink size={16} /> : <Expand size={16} />}
                <span className="hidden sm:inline">{expanded ? "Restore" : "Expand"}</span>
              </button>
            )}
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  className="vault-icon"
                  title="Previous result (←)"
                  aria-label="Previous result"
                  onClick={() => move(-1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="tabular-nums max-[370px]:sr-only">
                  {index + 1} / {items.length}
                </span>
                <button
                  type="button"
                  className="vault-icon"
                  title="Next result (→)"
                  aria-label="Next result"
                  onClick={() => move(1)}
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        )
      }
    >
      <div hidden={expanded}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-auto basis-48" aria-live="polite" aria-atomic="true">
            <h3 className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">
              {summary.name}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <SourceBadge source={summary.source} className="text-xs" />
              <LicenseBadge license={summary.license} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 max-sm:[&_.vault-control]:gap-1 max-sm:[&_.vault-control]:px-1.5">
            <ProjectToggle entry={summary} builder={builder} />
            <div className="flex items-center gap-1">
              <ShortlistButton entry={summary} />
              <CollectionButton entry={summary} expanded />
              <StarButton id={summary.id} />
            </div>
          </div>
        </div>
        <p className="my-3 text-sm leading-relaxed text-muted-fg">
          {summary.source === "itshover" && summary.previewKey
            ? "Choose a size and color, then copy or download the static SVG."
            : summary.description}
        </p>
      </div>
      {summary.previewKey ? (
        <PreviewFrame
          expanded={expanded}
          key={summary.id}
          name={summary.name}
          previewKey={summary.previewKey}
        />
      ) : (
        <NoPreview key={summary.id} entry={summary} />
      )}
      <div hidden={expanded}>
        <div className="mt-3">
          {entry?.install ? (
            <CodeBlock key={summary.id} code={entry.install} />
          ) : failed || entry ? (
            <p role="alert" className="text-muted-fg">
              Installation details unavailable. Open the full page to retry.
            </p>
          ) : (
            <p role="status" className="py-3 text-muted-fg">
              Loading install command…
            </p>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {entry && (
            <a
              className="inline-flex items-center gap-1.5 text-[.8125rem] text-muted-fg hover:text-fg"
              href={entry.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              {source.name} docs
              <ExternalLink size={14} />
            </a>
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
          {isIndicator(summary) && (
            <Link className="vault-control" to={"/loaders?indicator=" + summary.id}>
              Test timing <ArrowUpRight size={15} />
            </Link>
          )}
          <ProjectButton key={"zip-" + summary.id} items={[summary]} />
          <Alternatives key={summary.id} entry={summary} />
          <Link
            to={"/component/" + summary.id}
            state={{ fromCatalog: true }}
            className="vault-control ml-auto"
          >
            Full details
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </Modal>
  );
}
