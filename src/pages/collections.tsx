import { useId, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Folder, FolderPlus, Pencil, Plus, Trash2 } from "lucide-react";
import {
  addToCollection,
  collections,
  favorites,
  saveCollection,
  useStore,
  type Collection,
} from "@/lib/store";
import { entryById } from "@/lib/registry";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/modal";
import { Input, Select } from "@/components/ui/input";
import { ImportComponents } from "@/components/import-components";
import { LibraryBackup } from "@/components/library-backup";
import { EmptyState } from "@/components/empty-state";

function Editor({
  project,
  initialIds,
  initialName,
  onClose,
}: {
  project?: Collection;
  initialIds?: string[];
  initialName?: string;
  onClose: () => void;
}) {
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const saved = useStore(favorites);
  const projects = useStore(collections);
  const [target, setTarget] = useState("");
  const destination = projects.find((c) => c.id === target);
  const additions = initialIds?.filter((id) => !destination?.ids.includes(id)).length ?? 0;
  const nameId = useId(),
    notesId = useId();
  const navigate = useNavigate();
  if (confirm && project)
    return (
      <Modal title="Delete collection?" onClose={onClose}>
        <p className="leading-relaxed text-muted-fg [overflow-wrap:anywhere]">
          This will delete “{project.name}” and its notes. Your bookmarks and other collections will
          stay intact.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              collections.replace(collections.getSnapshot().filter((c) => c.id !== project.id));
              onClose();
              void navigate("/collections", { replace: true });
            }}
          >
            Delete collection
          </Button>
        </div>
      </Modal>
    );
  return (
    <Modal
      title={project ? "Edit collection" : initialIds ? "Save to collection" : "New collection"}
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          try {
            if (target && initialIds) {
              addToCollection(target, initialIds);
              onClose();
              void navigate("/collections/" + target);
              return;
            }
            const item = saveCollection(
              data.get("name") as string,
              data.get("notes") as string,
              initialIds ?? (data.has("saved") ? [...saved].reverse() : []),
              project?.id,
            );
            onClose();
            if (!project) void navigate("/collections/" + item.id);
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        {initialIds && (projects.length > 0 || target) && (
          <label className="grid gap-2 font-medium">
            Destination
            <Select
              aria-label="Destination"
              className="h-10 min-w-0 w-full bg-bg font-normal"
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                setError("");
              }}
            >
              <option value="">New collection</option>
              {target && !destination && (
                <option value={target} disabled>
                  Collection unavailable
                </option>
              )}
              {projects.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </label>
        )}
        <div hidden={!!target} className="space-y-4">
          <div className="space-y-2">
            <label className="block font-medium" htmlFor={nameId}>
              Collection name
            </label>
            <Input
              name="name"
              id={nameId}
              data-initial-focus=""
              defaultValue={project?.name ?? initialName}
              placeholder="e.g. Portfolio redesign"
              autoComplete="off"
              maxLength={80}
              required={!target}
              disabled={!!target}
              aria-invalid={!!error}
              aria-describedby={error ? nameId + "-error" : undefined}
              onChange={() => setError("")}
              className="h-10 bg-bg text-base sm:text-sm"
            />
            {error && (
              <p role="alert" id={nameId + "-error"} className="text-red-700 dark:text-red-300">
                {error}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <label className="block font-medium" htmlFor={notesId}>
              Project notes <span className="font-normal text-faint-fg">(optional)</span>
            </label>
            <textarea
              id={notesId}
              name="notes"
              rows={4}
              maxLength={2000}
              className="block w-full resize-y rounded-lg border border-border bg-bg px-3 py-2 text-base placeholder:text-faint-fg sm:text-sm"
              placeholder="What are you building? Where will these components go?"
              defaultValue={project?.notes}
            />
          </div>
        </div>
        {target && (
          <p className="text-sm leading-relaxed text-muted-fg" role="status">
            {!destination ? (
              "Choose another collection."
            ) : !additions ? (
              "All selected components are already here."
            ) : (
              <>
                Adding {additions} new {additions === 1 ? "component" : "components"} to the end of
                this collection. Existing order and notes stay intact.
              </>
            )}
          </p>
        )}
        {target && error && (
          <p className="text-red-700 dark:text-red-300" role="alert">
            {error}
          </p>
        )}
        {initialIds && !target && (
          <p className="text-sm text-muted-fg">
            Includes {initialIds.length} selected{" "}
            {initialIds.length === 1 ? "component" : "components"}.
          </p>
        )}
        {!project && !initialIds && saved.length > 0 && (
          <label className="flex cursor-pointer items-center gap-2 py-1">
            <input className="size-4 accent-accent-solid" type="checkbox" name="saved" />
            Include all bookmarks ({saved.length})
          </label>
        )}
        <div className="flex items-center justify-between gap-3 pt-1">
          {project && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setConfirm(true)}
              className="text-red-700 dark:text-red-300"
            >
              <Trash2 />
              Delete
            </Button>
          )}
          <Button
            type="submit"
            size="md"
            disabled={!!target && (!destination || !additions)}
            className="ml-auto"
          >
            {project ? "Save changes" : target ? "Add components" : "Create collection"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function EditCollection({
  variant = "default",
  project,
  initialIds,
  initialName,
}: {
  variant?: "default" | "outline";
  project?: Collection;
  initialIds?: string[];
  initialName?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {project ? (
        <button
          type="button"
          aria-haspopup="dialog"
          className="vault-control"
          onClick={() => setOpen(true)}
        >
          <Pencil size={15} />
          Edit collection
        </button>
      ) : (
        <Button
          type="button"
          aria-haspopup="dialog"
          size="md"
          variant={variant}
          onClick={() => setOpen(true)}
        >
          <Plus />
          {initialIds ? "Save to collection" : "New collection"}
        </Button>
      )}
      {open && (
        <Editor
          initialName={initialName}
          project={project}
          initialIds={initialIds}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function Collections() {
  const list = useStore(collections);
  const [params, setParams] = useSearchParams();
  const query = params.get("q")?.trim().toLowerCase() ?? "";
  const shown = list.filter(
    (c) =>
      !query ||
      [
        c.name,
        c.notes,
        ...Object.values(c.itemNotes ?? {}),
        ...c.ids.map((id) => entryById.get(id)?.name),
      ].some((text) => text?.toLowerCase().includes(query)),
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Collections</h1>
          <p className="mt-1.5 text-sm text-muted-fg" role="status">
            {shown.length} {shown.length === 1 ? "collection" : "collections"} ·{" "}
            {collections.isTemporary()
              ? "Storage unavailable. Changes last until reload."
              : "Stored in this browser"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ImportComponents save={(ids) => <EditCollection initialIds={ids} />} />
          <LibraryBackup />
          <EditCollection />
        </div>
      </div>
      {!list.length ? (
        <EmptyState
          icon={<FolderPlus />}
          title="Group components by project"
          description="Create a collection here or use the folder button on any component. A component can belong to several collections."
          action={
            <Button asChild variant="outline">
              <Link to="/">Explore components</Link>
            </Button>
          }
        />
      ) : !shown.length ? (
        <EmptyState
          title="No matching collections"
          description="Search for a collection, a note or a component name."
          action={
            <button type="button" className="vault-control" onClick={() => setParams({})}>
              Clear search
            </button>
          }
        />
      ) : (
        <div className="entry-grid">
          {shown.map((c) => {
            const thumbs = c.ids.filter((id) => entryById.get(id)?.thumbnail).slice(0, 3);
            return (
              <Link key={c.id} to={"/collections/" + c.id} className="entry-card overflow-clip">
                <div
                  className="grid aspect-[2/1] min-h-0 overflow-clip grid-flow-col grid-rows-2 gap-0.5 border-b border-border bg-bg"
                  style={{
                    gridTemplateColumns:
                      thumbs.length > 1 ? "minmax(0,1.45fr) minmax(0,1fr)" : "minmax(0,1fr)",
                  }}
                >
                  {thumbs.length ? (
                    thumbs.map((id, i) => (
                      <img
                        key={id}
                        alt=""
                        loading="lazy"
                        src={import.meta.env.BASE_URL + "covers/" + id + ".webp"}
                        className={
                          "h-full min-h-0 w-full object-cover " +
                          (i === 0 || thumbs.length === 2 ? "row-span-2" : "")
                        }
                      />
                    ))
                  ) : (
                    <div className="preview-dots row-span-2 grid place-items-center">
                      <Folder size={40} strokeWidth={1.3} className="text-muted-fg" />
                    </div>
                  )}
                </div>
                <div className="space-y-1.5 p-4">
                  <div className="flex items-center gap-3">
                    <h2 className="min-w-0 flex-1 font-semibold tracking-tight [overflow-wrap:anywhere]">
                      {c.name}
                    </h2>
                    <ArrowUpRight size={17} className="shrink-0 text-muted-fg" />
                  </div>
                  <p className="text-xs text-muted-fg">
                    {c.ids.length} {c.ids.length === 1 ? "component" : "components"}
                  </p>
                  {c.notes && (
                    <p className="line-clamp-2 pt-1 text-sm text-muted-fg [overflow-wrap:anywhere]">
                      {c.notes}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
