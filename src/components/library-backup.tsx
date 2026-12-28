import { useMemo, useState } from "react";
import { Archive, Download, Upload, Check } from "lucide-react";
import {
  collections,
  favorites,
  pinnedSearches,
  setups,
  savedPalettes,
  useStore,
  blindTests,
  projectDraft,
  draftSelection,
} from "@/lib/store";
import { backupFilename, createBackup, mergeBackup, readBackup } from "@/lib/backup";
import { downloadText } from "@/lib/download";
import { Modal } from "./modal";
import { Button } from "./ui/button";

function BackupDialog({ onClose }: { onClose: () => void }) {
  const projects = useStore(collections);
  const pins = useStore(pinnedSearches);
  const layouts = useStore(setups);
  const colors = useStore(savedPalettes);
  const saved = useStore(favorites);
  const draft = useStore(projectDraft);
  const shortlist = useStore(draftSelection);
  const tests = useStore(blindTests);
  const [file, setFile] = useState<ReturnType<typeof readBackup>>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const plan = useMemo(
    () =>
      file
        ? mergeBackup(file, saved, projects, pins, layouts, { draft, shortlist, tests }, colors)
        : null,
    [file, saved, projects, pins, layouts, draft, shortlist, tests, colors],
  );
  const counts = plan
    ? [
        ["Bookmarks", plan.bookmarks.length],
        ["Collections", plan.additions.length],
        ["Pinned searches", plan.searches.length],
        ["Playground setups", plan.setups.length],
        ["Saved colors", plan.palettes.length],
        ["Draft examples", plan.draft.length],
        ["Shortlist items", plan.shortlist.length],
        ["Blind test answers", plan.comparisons.restored],
      ].filter(([, count]) => count)
    : [];
  const hasAdditions = counts.length > 0;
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
    if (plan.draft.length) projectDraft.replace([...draft, ...plan.draft]);
    if (plan.shortlist.length) draftSelection.replace([...shortlist, ...plan.shortlist]);
    if (plan.comparisons.restored) blindTests.replace(plan.comparisons.tests);
    if (plan.palettes.length) savedPalettes.replace([...colors, ...plan.palettes]);
    if (plan.setups.length) setups.replace([...layouts, ...plan.setups]);
    if (plan.searches.length) pinnedSearches.replace([...pins, ...plan.searches]);
    if (plan.additions.length) collections.replace([...plan.additions, ...projects]);
    if (plan.bookmarks.length) favorites.replace([...saved, ...plan.bookmarks]);
    setFile(undefined);
    if (
      collections.isTemporary() ||
      favorites.isTemporary() ||
      pinnedSearches.isTemporary() ||
      setups.isTemporary() ||
      savedPalettes.isTemporary() ||
      projectDraft.isTemporary() ||
      draftSelection.isTemporary() ||
      blindTests.isTemporary()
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
          Includes bookmarks, collections and notes, pinned searches, palettes, gradients,
          playground setups, your project draft, shortlist and blind tests. Keep the JSON file
          private.
        </p>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() =>
            downloadText(
              createBackup(saved, projects, pins, layouts, { draft, shortlist, tests }, colors),
              backupFilename(),
              "application/json",
            )
          }
          disabled={
            !saved.length &&
            !projects.length &&
            !pins.length &&
            !layouts.length &&
            !colors.length &&
            !draft.length &&
            !shortlist.length &&
            !tests.length
          }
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
              {hasAdditions ? "Ready to import" : "No new items to add."}
            </p>
            {hasAdditions && (
              <dl className="space-y-1">
                {counts.map(([label, count]) => (
                  <div key={label} className="flex justify-between gap-3 text-sm">
                    <dt>{label}</dt>
                    <dd className="font-medium tabular-nums">{count}</dd>
                  </div>
                ))}
              </dl>
            )}
            {(plan.draft.length > 0 || plan.shortlist.length > 0) && (
              <p className="text-xs leading-relaxed text-muted-fg">
                New examples go after the current items, in backup order.
              </p>
            )}
            {plan.comparisons.conflicts > 0 && (
              <p className="text-xs leading-relaxed text-warning-text">
                Keeping your current answers for {plan.comparisons.conflicts} conflicting{" "}
                {plan.comparisons.conflicts === 1 ? "round" : "rounds"}.
              </p>
            )}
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
            {plan.palettes.length > 0 && (
              <p className="max-h-24 overflow-auto text-xs text-muted-fg [overflow-wrap:anywhere]">
                Saved colors · {plan.palettes.map((p) => p.name).join(" · ")}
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
