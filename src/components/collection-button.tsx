import { useId, useState } from "react";
import { FolderCheck, FolderPlus, Plus } from "lucide-react";
import type { EntrySummary } from "@/data";
import { sourceById } from "@/lib/registry";
import { assignComponent, collections, saveCollection, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Modal } from "./modal";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function CollectionButton({
  entry,
  expanded = false,
}: {
  entry: EntrySummary;
  expanded?: boolean;
}) {
  const list = useStore(collections);
  const [open, setOpen] = useState(false);
  const selected = list.some((c) => c.ids.includes(entry.id));
  const label =
    (selected ? "Organize " : "Add to collection — ") +
    entry.name +
    " from " +
    sourceById.get(entry.source)?.name;
  return (
    <>
      <button
        type="button"
        className={cn(expanded ? "vault-control" : "vault-icon", selected && "text-accent-text")}
        title={label}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {selected ? <FolderCheck size={17} /> : <FolderPlus size={17} />}
        {expanded && (
          <span className="hidden sm:inline">{selected ? "Organize" : "Add to collection"}</span>
        )}
      </button>
      {open && <Picker entry={entry} onClose={() => setOpen(false)} />}
    </>
  );
}

function Picker({ entry, onClose }: { entry: EntrySummary; onClose: () => void }) {
  const list = useStore(collections);
  const field = useId();
  const [error, setError] = useState("");
  const [create, setCreate] = useState(!list.length);
  const creating = create || !list.length;
  return (
    <Modal title="Add to collection" onClose={onClose}>
      <p className="-mt-2 mb-5 text-muted-fg">
        {entry.name} · {sourceById.get(entry.source)?.name}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const ids = new Set(data.getAll("collection").map(String));
          try {
            if (creating) {
              const made = saveCollection(data.get("name") as string, "", [entry.id]);
              ids.add(made.id);
            }
            assignComponent(entry.id, ids);
            e.currentTarget.closest("dialog")?.close();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        {list.length > 0 && (
          <fieldset className="mb-3 grid max-h-[36dvh] gap-1 overflow-y-auto overscroll-contain">
            <legend className="sr-only">Collections for this component</legend>
            {list.map((c) => (
              <label
                key={c.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted has-checked:bg-accent-soft"
              >
                <input
                  type="checkbox"
                  name="collection"
                  value={c.id}
                  defaultChecked={c.ids.includes(entry.id)}
                  className="size-4 shrink-0 accent-accent-solid"
                />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {c.name}
                  {c.itemNotes?.[entry.id] && (
                    <span className="block text-xs text-muted-fg">
                      Removing this component also deletes its note.
                    </span>
                  )}
                </span>
                <span className="text-xs text-muted-fg">{c.ids.length}</span>
              </label>
            ))}
          </fieldset>
        )}
        {creating ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor={field} className="font-medium">
                New collection name
              </label>
              {list.length > 0 && (
                <button
                  type="button"
                  className="cursor-pointer text-xs text-muted-fg"
                  onClick={() => {
                    setCreate(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
            <Input
              id={field}
              name="name"
              placeholder="e.g. Portfolio redesign"
              required
              maxLength={80}
              autoComplete="off"
              data-initial-focus=""
              autoFocus
              aria-invalid={!!error}
              aria-describedby={error ? field + "-error" : undefined}
              onChange={() => setError("")}
              className="h-10 bg-bg text-base sm:text-sm"
            />
            {error && (
              <p
                id={field + "-error"}
                role="alert"
                className="text-sm text-red-700 dark:text-red-300"
              >
                {error}
              </p>
            )}
          </div>
        ) : (
          <Button
            variant="ghost"
            type="button"
            className="text-sm text-accent-text"
            onClick={() => setCreate(true)}
          >
            <Plus />
            New collection
          </Button>
        )}
        <Button type="submit" className="mt-5 w-full" size="md">
          {creating ? "Create and add" : "Save changes"}
        </Button>
      </form>
    </Modal>
  );
}
