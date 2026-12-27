import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import type { EntrySummary } from "@/data";
import { sourceById, useFullEntry } from "@/lib/registry";
import { recents } from "@/lib/store";
import { Alternatives } from "./alternatives";
import { CodeBlock } from "./code-block";
import { CollectionButton } from "./collection-button";
import { LicenseBadge } from "./license-badge";
import { Modal } from "./modal";
import { PreviewFrame } from "./preview-frame";
import { SourceBadge } from "./source-badge";
import { StarButton } from "./star-button";

export function QuickView({
  items,
  start,
  onClose,
}: {
  items: EntrySummary[];
  start: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(start);
  const summary = items[index];
  const { entry, failed } = useFullEntry(summary);
  const source = sourceById.get(summary.source)!;
  useEffect(() => {
    recents.push(summary.id);
  }, [summary.id]);
  function move(delta: number) {
    setIndex((i) => (i + delta + items.length) % items.length);
  }
  return (
    <Modal
      title="Quick view"
      onClose={onClose}
      className="quick-view w-[min(96vw,55rem)] p-4 sm:p-5"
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
        items.length > 1 && (
          <div className="ml-auto flex items-center gap-1 text-xs text-muted-fg">
            <button
              type="button"
              className="vault-icon"
              title="Previous result (←)"
              aria-label="Previous result"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <span className="tabular-nums">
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
          </div>
        )
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0" aria-live="polite" aria-atomic="true">
          <h3 className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">
            {summary.name}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <SourceBadge source={summary.source} className="text-xs" />
            <LicenseBadge license={summary.license} />
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <CollectionButton entry={summary} expanded />
          <StarButton id={summary.id} />
        </div>
      </div>
      <p className="my-3 text-sm leading-relaxed text-muted-fg">
        {summary.source === "itshover" && summary.previewKey
          ? "Choose a size and color, then copy or download the static SVG."
          : summary.description}
      </p>
      {summary.previewKey ? (
        <PreviewFrame key={summary.id} name={summary.name} previewKey={summary.previewKey} />
      ) : (
        <p className="my-4 rounded-xl bg-muted p-4 leading-relaxed text-muted-fg">
          This entry has install instructions and documentation only.
        </p>
      )}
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
    </Modal>
  );
}
