import { useEffect, useRef, useState, type ReactNode } from "react";
import { ClipboardList, ArrowLeft } from "lucide-react";
import { matchReferences } from "@/lib/import-list";
import { SourceBadge } from "./source-badge";
import { Modal } from "./modal";
import { Button } from "./ui/button";

type Matches = Awaited<ReturnType<typeof matchReferences>>;
type Props = { save: (ids: string[]) => ReactNode };

function ImportDialog({ save, onClose }: Props & { onClose: () => void }) {
  const [input, setInput] = useState("");
  const [matches, setMatches] = useState<Matches>();
  const edit = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const overrides = useRef(new Map<string, boolean>());
  const [selected, setSelected] = useState(new Set<string>());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (matches) edit.current?.focus();
    else field.current?.focus();
  }, [matches]);
  function selectAll(checked: boolean) {
    const rows = matches?.choices ?? [];
    for (const { item } of rows) overrides.current.set(item.id, checked);
    setSelected(new Set(checked ? rows.map((row) => row.item.id) : []));
  }
  async function review() {
    setBusy(true);
    setError(false);
    try {
      const result = await matchReferences(input);
      setSelected(
        new Set(
          result.choices
            .filter(({ item, exact }) => overrides.current.get(item.id) ?? exact)
            .map((row) => row.item.id),
        ),
      );
      setMatches(result);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  const ids =
    matches?.choices.filter((row) => selected.has(row.item.id)).map((row) => row.item.id) ?? [];
  return (
    <Modal
      title={matches ? "Review components" : "Import components"}
      onClose={onClose}
      className="w-[min(94vw,34rem)]"
    >
      {matches ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              className="inline-flex gap-1 items-center cursor-pointer text-muted-fg hover:text-fg"
              type="button"
              ref={edit}
              onClick={() => setMatches(undefined)}
            >
              <ArrowLeft size={15} />
              Edit list
            </button>
            <p role="status" className="font-medium">
              {ids.length} of {matches.choices.length} selected
            </p>
          </div>
          {matches.missing.length > 0 && (
            <details className="rounded-lg bg-muted px-3 py-2.5" open={!matches.choices.length}>
              <summary className="cursor-pointer text-warning-text">
                Unmatched items ({matches.missing.length})
              </summary>
              <ul className="mt-2 max-h-28 overflow-auto space-y-1 text-xs text-muted-fg">
                {matches.missing.map((text) => (
                  <li key={text} className="font-mono [overflow-wrap:anywhere]">
                    {text}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {matches.choices.some((row) => !row.exact) && (
            <p className="text-sm leading-relaxed text-muted-fg">
              Some references match multiple components. Choose which of those to include.
            </p>
          )}
          {matches.choices.length ? (
            <>
              <div className="flex justify-end gap-4 text-[.8125rem]">
                <button
                  type="button"
                  className="text-accent-text cursor-pointer"
                  onClick={() => selectAll(true)}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="text-muted-fg cursor-pointer"
                  onClick={() => selectAll(false)}
                >
                  Clear selection
                </button>
              </div>
              <fieldset className="max-h-[38dvh] min-w-0 overflow-y-auto overscroll-contain border-y border-border divide-y divide-border">
                <legend className="sr-only">Matched components</legend>
                {matches.choices.map(({ item, exact }) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer gap-3 items-center p-2.5 hover:bg-muted"
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(item.id)}
                      onChange={(e) => {
                        overrides.current.set(item.id, e.target.checked);
                        const next = new Set(selected);
                        if (e.target.checked) next.add(item.id);
                        else next.delete(item.id);
                        setSelected(next);
                      }}
                      className="size-4 shrink-0 accent-accent-solid"
                    />
                    <span className="flex-1 min-w-0 [overflow-wrap:anywhere]">
                      <span className="block font-medium">{item.name}</span>
                      <SourceBadge source={item.source} />
                    </span>
                    {!exact && (
                      <span className="max-w-20 text-right text-xs text-muted-fg">
                        Multiple matches
                      </span>
                    )}
                  </label>
                ))}
              </fieldset>
              <div className="flex justify-end">
                {ids.length ? (
                  save(ids)
                ) : (
                  <Button type="button" size="md" disabled>
                    Save to collection
                  </Button>
                )}
              </div>
            </>
          ) : (
            <p className="text-muted-fg leading-relaxed">
              No catalog matches. Check each line and try a component link or its full install
              command.
            </p>
          )}
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void review();
          }}
        >
          <label className="grid gap-2 font-medium">
            Install commands, links or component IDs
            <textarea
              ref={field}
              name="references"
              aria-label="Component references"
              data-initial-focus=""
              rows={6}
              maxLength={40000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              readOnly={busy}
              autoComplete="off"
              spellCheck={false}
              className="block min-w-0 w-full resize-y rounded-lg bg-bg border border-border font-mono text-base sm:text-[.8125rem] font-normal p-3 leading-relaxed placeholder:text-faint-fg"
              placeholder={
                "npx shadcn@latest add button input\nhttps://ui.shadcn.com/docs/components/card"
              }
            />
          </label>
          <p className="text-muted-fg text-sm leading-relaxed">
            Paste one reference per line. UI Vault matches it against the catalog in your browser.
            Commands stay as text and links stay unopened.
          </p>
          {error && (
            <p role="alert" className="text-warning-text">
              Couldn’t load the complete catalog. Check your connection and retry.
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" size="md" disabled={busy || !input.trim()}>
              {busy ? "Matching…" : "Find components"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export function ImportComponents({ save }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="vault-control"
        onClick={() => setOpen(true)}
      >
        <ClipboardList size={16} />
        Import list
      </button>
      {open && <ImportDialog save={save} onClose={() => setOpen(false)} />}
    </>
  );
}
