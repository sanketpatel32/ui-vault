import { useEffect, useRef, useState, type ReactNode } from "react";
import { ClipboardList, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Input, Select } from "./ui/input";
import { matchReferences, reviewMatches } from "@/lib/import-list";
import { SourceBadge } from "./source-badge";
import { Modal } from "./modal";
import { Button } from "./ui/button";

const pageSize = 24;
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
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [start, setStart] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const choices = matches?.choices ?? [];
  const multiple = choices.filter((row) => !row.exact).length;
  const results = reviewMatches(choices, query, kind);
  const shown = results.slice(start, start + pageSize);
  const picked = results.filter((row) => selected.has(row.item.id));
  const allSelected = picked.length === results.length;
  const bulk = useRef<HTMLButtonElement>(null);
  function select(ids: string[], checked: boolean) {
    const next = new Set(selected);
    for (const id of ids) {
      overrides.current.set(id, checked);
      if (checked) next.add(id);
      else next.delete(id);
    }
    setSelected(next);
  }
  function resetFilters() {
    setQuery("");
    setKind("");
    setStart(0);
    search.current?.focus();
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
      resetFilters();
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
      className="w-[min(94vw,34rem)] max-sm:p-4"
    >
      {matches ? (
        <div className="space-y-3 sm:space-y-4">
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
          {multiple > 0 && (
            <p className="text-sm leading-relaxed text-muted-fg">
              Some references match multiple components. Choose which of those to include.
            </p>
          )}
          {matches.choices.length ? (
            <>
              {(choices.length > 6 || multiple > 0) && (
                <div className="flex flex-wrap gap-2">
                  <Input
                    type="search"
                    ref={search}
                    value={query}
                    placeholder="Find by name or library"
                    aria-label="Filter imported components"
                    className="min-w-0 flex-1 basis-44 text-base sm:text-sm"
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setStart(0);
                    }}
                  />
                  {multiple > 0 && (
                    <Select
                      aria-label="Match type"
                      value={kind}
                      onChange={(e) => {
                        setKind(e.target.value);
                        setStart(0);
                      }}
                      className="max-w-full max-sm:w-full"
                    >
                      <option value="">All matches ({choices.length})</option>
                      <option value="multiple">Multiple matches ({multiple})</option>
                      <option value="exact">Exact matches ({choices.length - multiple})</option>
                    </Select>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-1 text-[.8125rem]">
                <div className="flex items-center gap-1">
                  <span role="status" className="tabular-nums text-muted-fg">
                    {!results.length ? (
                      "No matches"
                    ) : results.length > pageSize ? (
                      <>
                        {start + 1}–{start + shown.length} of {results.length}
                      </>
                    ) : results.length === 1 ? (
                      "1 match"
                    ) : (
                      results.length + " matches"
                    )}
                  </span>
                  {results.length > pageSize && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous matches"
                        className="vault-icon disabled:opacity-30"
                        disabled={!start}
                        onClick={() => setStart(start - pageSize)}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next matches"
                        className="vault-icon disabled:opacity-30"
                        disabled={start + pageSize >= results.length}
                        onClick={() => setStart(start + pageSize)}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </>
                  )}
                </div>
                {results.length ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {!allSelected && picked.length > 0 && (
                      <button
                        type="button"
                        className="vault-control"
                        onClick={() => {
                          select(
                            picked.map((row) => row.item.id),
                            false,
                          );
                          bulk.current?.focus();
                        }}
                      >
                        Clear ({picked.length})
                      </button>
                    )}
                    <button
                      ref={bulk}
                      type="button"
                      className="vault-control"
                      onClick={() =>
                        select(
                          results.map((row) => row.item.id),
                          !allSelected,
                        )
                      }
                    >
                      {allSelected ? "Clear" : "Select"}{" "}
                      {results.length === choices.length ? "all" : "matches"} ({results.length})
                    </button>
                  </div>
                ) : (
                  <button type="button" className="vault-control" onClick={resetFilters}>
                    Clear filters
                  </button>
                )}
              </div>
              <fieldset
                key={start + "-" + kind + "-" + query}
                className="max-h-[min(31dvh,22rem)] sm:max-h-[min(38dvh,22rem)] min-w-0 overflow-y-auto overscroll-contain border-y border-border divide-y divide-border"
              >
                <legend className="sr-only">Matched components</legend>
                {shown.map(({ item, exact }) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer gap-3 items-center p-2.5 hover:bg-muted"
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(item.id)}
                      onChange={(e) => select([item.id], e.target.checked)}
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
