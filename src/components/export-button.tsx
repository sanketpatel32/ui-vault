import { useState, useEffect } from "react";
import { Download, Share2, Link2, FileText, Terminal } from "lucide-react";
import type { EntrySummary, UIEntry } from "@/data";
import { downloadText } from "@/lib/download";
import { loadSelection } from "@/lib/registry";
import { shortlistLink, toMarkdown } from "@/lib/shortlist";
import { useManager } from "@/lib/store";
import { CommandPicker } from "./command-picker";
import { ManagerSelect } from "./manager-select";
import { Modal } from "./modal";
import { useCompactLink, maxLinkLength } from "@/lib/packed-picks";
import { PhoneLink } from "./phone-link";
import { CopyButton } from "./copy-button";
import { Button } from "./ui/button";

const formats = [
  { name: "Link", icon: Link2 },
  { name: "Markdown", icon: FileText },
  { name: "Install commands", icon: Terminal },
] as const;

function ExportDialog({
  items,
  notes,
  itemNotes,
  kitLink,
  onClose,
}: {
  items: EntrySummary[];
  notes?: string;
  itemNotes?: Record<string, string>;
  kitLink?: string;
  onClose: () => void;
}) {
  const [format, setFormat] = useState<(typeof formats)[number]["name"]>("Link");
  const link = format === "Link";
  const [skipped, setSkipped] = useState(new Set<string>());
  const [include, setInclude] = useState(false);
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{
    items: EntrySummary[];
    attempt: number;
    rows: UIEntry[] | null;
  }>();
  const url = useCompactLink(kitLink ?? shortlistLink(items));
  useEffect(() => {
    if (link) return;
    let active = true;
    loadSelection(items)
      .then((rows) => {
        if (active) setResult({ items, attempt, rows });
      })
      .catch(() => {
        if (active) setResult({ items, attempt, rows: null });
      });
    return () => {
      active = false;
    };
  }, [items, attempt, link]);
  const rows = result?.items === items && result.attempt === attempt ? result.rows : undefined;
  const manager = useManager();
  const hasNotes = notes || items.some((item) => itemNotes?.[item.id]);
  const markdown =
    rows && format === "Markdown"
      ? toMarkdown(rows, include ? notes : "", manager, include ? itemNotes : undefined)
      : "";
  function download() {
    downloadText(markdown, "ui-vault-shortlist.md", "text/markdown");
  }
  return (
    <Modal title="Share or export" onClose={onClose} className="w-[min(94vw,38rem)] max-sm:p-4">
      <p className="-mt-2 mb-5 text-muted-fg">
        {items.length} {items.length === 1 ? "component" : "components"}
        <span className="hidden sm:inline"> in the current results</span>
      </p>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Export format"
          className="flex items-stretch gap-1 rounded-lg border border-border p-1 max-sm:w-full"
        >
          {formats.map(({ name, icon: Icon }) => (
            <button
              type="button"
              key={name}
              aria-pressed={format === name}
              aria-label={name}
              onClick={() => setFormat(name)}
              className="flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-[.8125rem] font-medium text-muted-fg aria-pressed:bg-muted aria-pressed:text-fg max-sm:flex-1"
            >
              <Icon className="hidden sm:block" size={15} />
              {name === "Install commands" ? (
                <>
                  <span className="sm:hidden">Commands</span>
                  <span className="hidden sm:inline">{name}</span>
                </>
              ) : (
                name
              )}
            </button>
          ))}
        </div>
        {!link && <ManagerSelect className="border border-border bg-bg" />}
      </div>
      {link ? (
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 font-semibold">
            {kitLink ? "Starter kit link" : "Read-only link"}
          </h3>
          {url.length <= maxLinkLength ? (
            <>
              <p className="text-sm leading-relaxed text-muted-fg">
                {kitLink
                  ? "Open the kit with your swaps and checkboxes intact. Anyone can edit their own copy."
                  : "Anyone with this link can open a snapshot of these components. Your collection name and notes stay private."}
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  onFocus={(e) => e.target.select()}
                  value={url}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 text-sm text-muted-fg focus:outline-ring"
                  aria-label={kitLink ? "Starter kit link" : "Shortlist link"}
                />
                <CopyButton text={url} label="Copy link" showLabel />
                <PhoneLink url={url} />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-fg">
              This selection is too large for a reliable link. Narrow the results or export the
              complete list as Markdown.
            </p>
          )}
        </section>
      ) : (
        <section className="space-y-3">
          {format === "Markdown" && (
            <p className="leading-relaxed text-muted-fg">
              Includes descriptions, original docs, licenses, setup notes and unique install
              commands.
            </p>
          )}
          {format === "Markdown" && hasNotes && (
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-accent-solid"
                checked={include}
                onChange={(e) => setInclude(e.target.checked)}
              />
              Include project and component notes in Markdown
            </label>
          )}
          {rows === undefined ? (
            <p className="text-muted-fg" role="status">
              Preparing export…
            </p>
          ) : !rows ? (
            <div role="alert">
              Couldn’t load every component.{" "}
              <button type="button" className="vault-control" onClick={() => retry((v) => v + 1)}>
                Retry
              </button>
            </div>
          ) : format === "Install commands" ? (
            <CommandPicker
              rows={rows}
              manager={manager}
              skipped={skipped}
              setSkipped={setSkipped}
            />
          ) : (
            <>
              <pre
                tabIndex={0}
                aria-label="Markdown preview"
                className="max-h-[24dvh] overflow-auto overscroll-contain whitespace-pre-wrap rounded-lg border border-border bg-bg p-3 text-xs leading-relaxed text-muted-fg [overflow-wrap:anywhere]"
              >
                {markdown}
              </pre>
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <CopyButton key={manager} text={markdown} label="Copy Markdown" showLabel />
                <Button type="button" size="md" onClick={download}>
                  <Download />
                  Download .md
                </Button>
              </div>
            </>
          )}
        </section>
      )}
    </Modal>
  );
}

export function ExportButton({
  items,
  notes,
  itemNotes,
  kitLink,
}: {
  items: EntrySummary[];
  notes?: string;
  itemNotes?: Record<string, string>;
  kitLink?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="vault-control"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Share2 size={15} />
        Share & export
      </button>
      {open && (
        <ExportDialog
          items={items}
          notes={notes}
          itemNotes={itemNotes}
          kitLink={kitLink}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
