import { useMemo, useState } from "react";
import { Archive, Download, Upload, Check } from "lucide-react";
import { collections, favorites, pinnedSearches, setups, useStore } from "@/lib/store";
import { backupFilename, createBackup, mergeBackup, readBackup } from "@/lib/backup";
import { downloadText } from "@/lib/download";
import { Modal } from "./modal";
import { Button } from "./ui/button";

function BackupDialog({ onClose }: { onClose: () => void }) {
  const projects = useStore(collections);
  const pins = useStore(pinnedSearches);
  const layouts = useStore(setups);
  const saved = useStore(favorites);
  const [file, setFile] = useState<ReturnType<typeof readBackup>>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const plan = useMemo(
    () => (file ? mergeBackup(file, saved, projects, pins, layouts) : null),
    [file, saved, projects, pins, layouts],
  );
  const hasAdditions =
    plan &&
    plan.bookmarks.length + plan.additions.length + plan.searches.length + plan.setups.length > 0;
  async function load(input: HTMLInputElement) {
    const chosen = input.files?.[0];
    if (!chosen) return;
    setFile(undefined);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (chosen.size > 16 * 1024 * 1024) throw Error("This backup exceeds the 16 MB file limit.");
      setFile(readBackup(await chosen.text()));
    } catch (err) {
      setError(
        err instanceof SyntaxError
          ? "This file isn’t valid JSON. Choose another backup."
          : (err as Error).message,
      );
    } finally {
      input.value = "";
      setBusy(false);
    }
  }
  function restore() {
    if (!plan) return;
    if (plan.setups.length) setups.replace([...layouts, ...plan.setups]);
    if (plan.searches.length) pinnedSearches.replace([...pins, ...plan.searches]);
    if (plan.additions.length) collections.replace([...plan.additions, ...projects]);
    if (plan.bookmarks.length) favorites.replace([...saved, ...plan.bookmarks]);
    setFile(undefined);
    if (
      collections.isTemporary() ||
      favorites.isTemporary() ||
      pinnedSearches.isTemporary() ||
      setups.isTemporary()
    ) {
      setError(
        "Browser storage is full or unavailable. Some changes will only last until reload. Keep the backup file.",
      );
    } else setMessage("Library restored. Your previous bookmarks and collections are still here.");
  }
  return (
    <Modal title="Back up and restore" onClose={onClose} className="w-[min(92vw,30rem)]">
      <div className="space-y-3">
        <h3 className="font-semibold">Download a backup</h3>
        <p className="leading-relaxed text-muted-fg">
          Includes bookmarks, pinned searches, playground setups, collections and their project and
          component notes in this browser. Keep the JSON file private.
        </p>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() =>
            downloadText(
              createBackup(saved, projects, pins, layouts),
              backupFilename(),
              "application/json",
            )
          }
          disabled={!saved.length && !projects.length && !pins.length && !layouts.length}
        >
          <Download />
          Download backup
        </Button>
      </div>
      <hr className="my-5" />
      <div className="space-y-3">
        <h3 className="font-semibold">Restore from a file</h3>
        <p className="leading-relaxed text-muted-fg">
          Review additions before importing. Existing items stay intact and duplicates are skipped.
        </p>
        <label className="vault-control relative overflow-hidden focus-within:ring-2 focus-within:ring-ring">
          <Upload size={15} />
          {busy ? "Reading…" : "Choose backup"}
          <input
            type="file"
            disabled={busy}
            accept=".json,application/json"
            onChange={(e) => void load(e.currentTarget)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        {error && (
          <p role="alert" className="text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="flex gap-2 text-accent-text">
            <Check size={18} className="shrink-0" />
            {message}
          </p>
        )}
        {plan && file && (
          <div className="space-y-3 rounded-xl border border-border bg-bg p-4">
            <p className="font-medium" role="status">
              {hasAdditions
                ? "New bookmarks (" +
                  plan.bookmarks.length +
                  ") · New collections (" +
                  plan.additions.length +
                  ") · New searches (" +
                  plan.searches.length +
                  ") · New setups (" +
                  plan.setups.length +
                  ")"
                : "No new items to add."}
            </p>
            {plan.additions.length > 0 && (
              <ul className="max-h-32 space-y-1 overflow-auto overscroll-contain text-muted-fg">
                {plan.additions.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3">
                    <span className="min-w-0 [overflow-wrap:anywhere]">{c.name}</span>
                    <span className="shrink-0 text-xs">
                      {c.ids.length} {c.ids.length === 1 ? "component" : "components"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {plan.searches.length > 0 && (
              <p className="max-h-24 overflow-auto text-xs text-muted-fg [overflow-wrap:anywhere]">
                {plan.searches.map((p) => p.name).join(" · ")}
              </p>
            )}
            {plan.setups.length > 0 && (
              <p className="max-h-24 overflow-auto text-xs text-muted-fg [overflow-wrap:anywhere]">
                Playground setups · {plan.setups.map((p) => p.name).join(" · ")}
              </p>
            )}
            {plan.renamed.length > 0 && (
              <p className="text-xs leading-relaxed text-muted-fg">
                Conflicting names have a number added to keep both versions.
              </p>
            )}
            {file.unavailable > 0 && (
              <p className="text-xs text-warning-text">
                Unavailable components skipped ({file.unavailable})
              </p>
            )}
            {hasAdditions && (
              <Button type="button" size="md" onClick={restore}>
                Import items
              </Button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

export function LibraryBackup() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="vault-control"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Archive size={15} />
        Back up & restore
      </button>
      {open && <BackupDialog onClose={() => setOpen(false)} />}
    </>
  );
}
