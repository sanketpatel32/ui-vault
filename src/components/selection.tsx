import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Check, Columns2, ListChecks, X } from "lucide-react";
import type { EntrySummary } from "@/data";
import type { Selection } from "@/lib/use-selection";
import { sourceById } from "@/lib/registry";
import { favorites, selectItems, useStore } from "@/lib/store";
import { EditCollection } from "@/pages/collections";
import { Modal } from "./modal";
import { CopyButton } from "./copy-button";
import { IconPackButton } from "./icon-pack-button";
import { ProjectLink } from "./project-button";
import { ExportButton } from "./export-button";
import { Button } from "./ui/button";

import { ComparisonDialog } from "./comparison-dialog";

function Review({
  items,
  openPage,
  onClose,
}: {
  items: EntrySummary[];
  openPage?: boolean;
  onClose: () => void;
}) {
  const saved = useStore(favorites);
  const [clearing, setClearing] = useState<EntrySummary[]>();
  const ids = items.map((item) => item.id);
  const additions = ids.filter((id) => !saved.includes(id));
  return (
    <Modal
      title={"Selected components (" + items.length + ")"}
      onClose={onClose}
      className="w-[min(94vw,34rem)]"
    >
      <ul className="mb-5 max-h-[44dvh] divide-y divide-border overflow-y-auto overscroll-contain">
        {items.map((item) => {
          const source = sourceById.get(item.source)!.name;
          return (
            <li key={item.id} className="flex items-center gap-3 py-2">
              {item.source === "itshover" && item.previewKey ? (
                <img
                  className="mx-4 size-8 dark:invert"
                  src={
                    import.meta.env.BASE_URL +
                    "itshover/" +
                    item.id.slice("itshover-".length) +
                    ".svg"
                  }
                  alt=""
                  width="32"
                  height="32"
                  loading="lazy"
                />
              ) : (
                item.thumbnail && (
                  <img
                    className="w-16 rounded-md"
                    src={import.meta.env.BASE_URL + "covers/" + item.id + ".webp"}
                    alt=""
                    width="64"
                    height="35"
                    loading="lazy"
                  />
                )
              )}
              <div className="flex-1 min-w-0 [overflow-wrap:anywhere]">
                <div className="font-medium">{item.name}</div>
                <div className="text-xs text-muted-fg">{source}</div>
              </div>
              <button
                type="button"
                className="vault-icon"
                aria-label={"Remove " + item.name + " from " + source + " from selection"}
                onClick={() => {
                  selectItems([item.id], false);
                  if (items.length === 1) onClose();
                }}
              >
                <X size={16} />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        {openPage && (
          <Link className="vault-control" to="/shortlist">
            <ListChecks size={15} /> Open shortlist
          </Link>
        )}
        <EditCollection initialIds={ids} />
        <button
          type="button"
          className="vault-control"
          disabled={!additions.length}
          onClick={() => favorites.replace([...saved, ...additions])}
        >
          {additions.length ? (
            <>
              <Bookmark size={15} /> Bookmark all
            </>
          ) : (
            <>
              <Check size={15} /> All bookmarked
            </>
          )}
        </button>
        <CopyButton entries={items} label="Copy install commands" showLabel />
        <IconPackButton items={items} />
        <ProjectLink items={items} />
        <ExportButton items={items} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        {clearing === items ? (
          <>
            <span className="mr-auto text-muted-fg">Clear all {items.length} picks?</span>
            <button type="button" className="vault-control" onClick={() => setClearing(undefined)}>
              Keep
            </button>
            <Button
              type="button"
              onClick={() => {
                selectItems(ids, false);
                onClose();
              }}
            >
              Clear all
            </Button>
          </>
        ) : (
          <button type="button" className="vault-control" onClick={() => setClearing(items)}>
            Clear selection
          </button>
        )}
      </div>
      {favorites.isTemporary() && (
        <p role="alert" className="mt-3 text-warning-text">
          Storage unavailable. Bookmarks will only last until reload.
        </p>
      )}
    </Modal>
  );
}

export function ReviewShortlist({ items }: { items: EntrySummary[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="vault-control"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <ListChecks size={16} /> Review all ({items.length})
      </button>
      {open && <Review items={items} onClose={() => setOpen(false)} />}
    </>
  );
}

export function SelectionTray({ selection }: { selection: Selection }) {
  const [dialog, setDialog] = useState<"review" | "compare">();
  const { items, stop } = selection;
  if (!items) return null;
  const close = () => setDialog(undefined);
  // Another tab can remove the last pick while a dialog is open.
  if (dialog && items.length < (dialog === "compare" ? 2 : 1)) close();
  return (
    <div
      role="group"
      aria-label="Component selection"
      data-selection-tray=""
      className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto flex w-fit max-w-full items-center justify-center gap-2 rounded-2xl border border-border bg-panel p-2 shadow-xl shadow-black/20 sm:gap-3 sm:px-3"
    >
      {!items.length ? (
        <span className="min-w-0 flex-1 pl-2 text-sm text-muted-fg" role="status">
          Select items to compare or save
        </span>
      ) : (
        <>
          <button
            className="vault-control max-sm:gap-1"
            type="button"
            aria-haspopup="dialog"
            onClick={() => setDialog("review")}
          >
            <ListChecks className="max-sm:hidden" size={16} />
            <span aria-live="polite">Review ({items.length})</span>
          </button>
          <Button
            disabled={items.length < 2}
            aria-haspopup="dialog"
            type="button"
            onClick={() => setDialog("compare")}
          >
            <Columns2 /> Compare
          </Button>
        </>
      )}
      <button
        type="button"
        aria-label="Done selecting"
        title="Done selecting"
        className="vault-icon"
        onClick={stop}
      >
        <X size={17} />
      </button>
      {dialog === "review" && items.length > 0 && <Review items={items} openPage onClose={close} />}
      {dialog === "compare" && items.length > 1 && (
        <ComparisonDialog items={items} onClose={close} />
      )}
    </div>
  );
}
