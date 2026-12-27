import { useState } from "react";
import { ArrowUp, ArrowDown, ListOrdered, X } from "lucide-react";
import { entryById, sourceById } from "@/lib/registry";
import { saveCollectionOrder, type Collection } from "@/lib/store";
import { Modal } from "./modal";
import { Button } from "./ui/button";

function OrderEditor({ project, onClose }: { project: Collection; onClose: () => void }) {
  const [original] = useState(project);
  const [ids, setIds] = useState(original.ids);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const removed = original.ids.length - ids.length;
  const dirty = removed > 0 || ids.some((id, i) => original.ids[i] !== id);
  function move(index: number, delta: number) {
    const position = index + delta;
    if (position < 0 || position >= ids.length) return;
    const next = ids.slice();
    const [id] = next.splice(index, 1);
    next.splice(position, 0, id);
    setIds(next);
    setNotice(
      entryById.get(id)!.name + " moved to position " + (position + 1) + " of " + ids.length + ".",
    );
  }
  return (
    <Modal title="Organize components" onClose={onClose} className="w-[min(95vw,36rem)]">
      <p className="mb-3 text-muted-fg leading-relaxed">
        Arrange the full collection, including items hidden by filters. Removing a component keeps
        its bookmarks and other collections intact.
      </p>
      <span role="status" className="sr-only">
        {notice}
      </span>
      <ol className="max-h-[48dvh] overflow-y-auto overscroll-contain divide-y divide-border">
        {ids.map((id, index) => {
          const entry = entryById.get(id)!;
          const source = sourceById.get(entry.source)!.name;
          const label = entry.name + " from " + source;
          return (
            <li key={id} className="flex items-center gap-2 py-2 sm:gap-3">
              <span className="min-w-5 text-center text-xs text-muted-fg tabular-nums">
                {index + 1}
              </span>
              {entry.thumbnail && (
                <img
                  src={import.meta.env.BASE_URL + "covers/" + id + ".webp"}
                  alt=""
                  className="hidden w-16 rounded-md sm:block"
                  loading="lazy"
                />
              )}
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <div className="font-medium">{entry.name}</div>
                <div className="text-xs text-muted-fg">{source}</div>
                {original.itemNotes?.[id] && (
                  <p className="line-clamp-2 text-xs text-muted-fg">{original.itemNotes[id]}</p>
                )}
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  className="vault-icon aria-disabled:cursor-default aria-disabled:opacity-30"
                  aria-disabled={index === 0}
                  title="Move up"
                  aria-label={"Move " + label + " up"}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  className="vault-icon aria-disabled:cursor-default aria-disabled:opacity-30"
                  aria-disabled={index === ids.length - 1}
                  title="Move down"
                  aria-label={"Move " + label + " down"}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  type="button"
                  className="vault-icon"
                  title="Remove from collection"
                  aria-label={"Remove " + label}
                  onClick={() => {
                    setIds(ids.filter((x) => x !== id));
                    setNotice(entry.name + " removed from the list.");
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="border-t border-border pt-4">
        {removed > 0 && (
          <p className="mb-3 text-sm text-muted-fg" role="status">
            {ids.length === 0
              ? "Saving will empty this collection."
              : removed + " " + (removed === 1 ? "component" : "components") + " will be removed."}
          </p>
        )}
        {original.ids.some((id) => original.itemNotes?.[id] && !ids.includes(id)) && (
          <p role="alert" className="mb-3 text-xs text-warning-text">
            Removed components will lose their notes in this collection.
          </p>
        )}
        {error && (
          <p role="alert" className="mb-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={!dirty}
            onClick={() => {
              setIds(original.ids);
              setNotice("Changes reset.");
            }}
          >
            Reset
          </Button>
          <Button
            type="button"
            size="md"
            disabled={!dirty}
            onClick={(e) => {
              try {
                saveCollectionOrder(original, ids);
                e.currentTarget.closest("dialog")?.close();
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          >
            Save changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function OrganizeCollection({ project }: { project: Collection }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="vault-control"
        onClick={() => setOpen(true)}
      >
        <ListOrdered size={16} /> Organize
      </button>
      {open && <OrderEditor project={project} onClose={() => setOpen(false)} />}
    </>
  );
}
