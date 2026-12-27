import { useState } from "react";
import { MessageSquarePlus, NotebookPen } from "lucide-react";
import type { EntrySummary } from "@/data";
import { itemNoteLimit, saveItemNote, type Collection } from "@/lib/store";
import { Modal } from "./modal";
import { Button } from "./ui/button";

export function CollectionNote({ project, entry }: { project: Collection; entry: EntrySummary }) {
  const text = project.itemNotes?.[entry.id] ?? "";
  const [draft, setDraft] = useState<{ original: string; value: string }>();
  const [error, setError] = useState("");
  const action = text ? "Edit note" : "Add note";
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={action + " for " + entry.name}
        title={text || action}
        className="relative z-10 flex w-full min-w-0 cursor-pointer items-start gap-2 rounded-b-[inherit] border-t border-border px-4 py-2.5 text-left text-xs leading-relaxed text-muted-fg hover:text-fg"
        onClick={() => {
          setDraft({ original: text, value: text });
          setError("");
        }}
      >
        {text ? (
          <NotebookPen size={14} className="mt-0.5 shrink-0 text-accent-text" />
        ) : (
          <MessageSquarePlus size={14} className="mt-0.5 shrink-0" />
        )}
        <span className="line-clamp-2 sm:[.entry-grid_&]:line-clamp-1 sm:[.icon-grid_&]:line-clamp-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
          {text || action}
        </span>
      </button>
      {draft && (
        <Modal title={action + " for " + entry.name} onClose={() => setDraft(undefined)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                saveItemNote(project.id, entry.id, draft.original, draft.value);
                e.currentTarget.closest("dialog")?.close();
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          >
            <label className="grid gap-2 font-medium">
              <span className="[overflow-wrap:anywhere]">{project.name}</span>
              <textarea
                rows={5}
                maxLength={itemNoteLimit}
                value={draft.value}
                onChange={(e) => setDraft({ ...draft, value: e.target.value })}
                data-initial-focus=""
                aria-label="Component note"
                placeholder="Where will you use this? What should change?"
                className="w-full min-w-0 rounded-lg border border-border bg-bg p-3 text-base font-normal sm:text-sm"
              />
            </label>
            <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-fg">
              <p className="flex-1">
                Private to this collection. Shared links never include your notes.
              </p>
              <span className="tabular-nums">
                {draft.value.length} / {itemNoteLimit}
              </span>
            </div>
            {error && (
              <p role="alert" className="text-warning-text">
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={(e) => e.currentTarget.closest("dialog")?.close()}
              >
                Cancel
              </Button>
              <Button type="submit" size="md" disabled={draft.value.trim() === draft.original}>
                {draft.original && !draft.value.trim() ? "Remove note" : "Save note"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
