import { useState } from "react";
import { Download, FileInput, PanelsTopLeft } from "lucide-react";
import { downloadText } from "@/lib/download";
import { maxStudioFile, readStudioFile, studioFile, type StudioDraft } from "@/lib/studio-file";
import { entryById } from "@/lib/registry";
import { Modal } from "./modal";
import { Button } from "./ui/button";

export function StudioFiles({
  current,
  onRestore,
  onClose,
}: {
  current: StudioDraft;
  onRestore: (draft: StudioDraft) => void;
  onClose: () => void;
}) {
  const [pending, setPending] = useState<ReturnType<typeof readStudioFile>>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function download(template: boolean) {
    setError("");
    try {
      const view = current.table ? "table" : "chart";
      downloadText(
        studioFile(current, template),
        view + (template ? "-template" : "-draft") + ".json",
        "application/json",
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function load(file: File) {
    setBusy(true);
    setError("");
    setPending(undefined);
    try {
      if (file.size > maxStudioFile) throw Error("Choose a Chart Studio file up to 1 MB.");
      setPending(readStudioFile(await file.text(), current));
    } catch (err) {
      setError(
        err instanceof SyntaxError
          ? "This file isn’t valid JSON. Open a CSV or TSV from the Data panel."
          : (err as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }
  const next = pending?.draft;
  return (
    <Modal title="Drafts and templates" className="w-[min(92vw,30rem)]" onClose={onClose}>
      <div className="space-y-4 leading-relaxed">
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={busy}
            onClick={() => download(false)}
          >
            <Download />
            Save draft
          </Button>
          <p className="text-muted-fg">
            Keep this file private. It includes the full spreadsheet, even unchecked columns, and
            both chart and table settings.
          </p>
        </div>
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={busy}
            onClick={() => download(true)}
          >
            <PanelsTopLeft />
            Save template
          </Button>
          <p className="text-muted-fg">
            Reuse the current {current.table ? "table" : "chart"} on a new sheet. Includes the
            title, selected column names and display settings. All data rows stay out of the file.
          </p>
        </div>
        <hr />
        <p className="text-muted-fg">
          Open a saved JSON file. Templates match columns by name on the current sheet.
        </p>
        <label className="vault-control relative overflow-hidden focus-within:ring-2 focus-within:ring-ring">
          <FileInput size={15} />
          {busy ? "Reading…" : "Open draft or template"}
          <input
            type="file"
            accept="application/json,.json"
            disabled={busy}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (file) void load(file);
            }}
          />
        </label>
        {error && (
          <p role="alert" className="text-warning-text [overflow-wrap:anywhere]">
            {error}
          </p>
        )}
        {pending && next && (
          <div className="space-y-2 rounded-xl border border-border bg-bg p-4">
            <div role="status">
              <p className="font-semibold [overflow-wrap:anywhere]">
                {(next.table ? next.tableTitle : next.title).trim() || "Untitled"}
              </p>
              <p className="text-xs text-muted-fg">
                {next.table ? "Table" : entryById.get(next.chart)?.name} ·{" "}
                {pending.template ? "Template" : "Draft"}
              </p>
            </div>
            <p className="text-muted-fg">
              {pending.template
                ? "Apply these settings to the current spreadsheet."
                : "Opening this draft replaces your spreadsheet and both sets of settings."}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="button" size="md" onClick={() => onRestore(next)}>
                {pending.template ? "Apply template" : "Replace workspace"}
              </Button>
              <Button type="button" size="md" variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
