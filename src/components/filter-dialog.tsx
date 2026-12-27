import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, Search, X } from "lucide-react";
import { categories, type EntrySummary, type License } from "@/data";
import { browseResults, liveOnly, filterCounts, stackLabel, type Facets } from "@/lib/browse";
import { LICENSE_LABEL } from "@/lib/license";
import { Input, Select } from "./ui/input";
import { Modal } from "./modal";
import { Button } from "./ui/button";

function Choice({
  title,
  value,
  options,
  label,
  change,
}: {
  title: string;
  value: string;
  options: Map<string, number>;
  label: (value: string) => string;
  change: (newValue: string) => void;
}) {
  const choices = Array.from(options.keys()).sort((a, b) => label(a).localeCompare(label(b)));
  if (value && !options.has(value)) choices.push(value);
  return (
    <label className="grid min-w-0 gap-2 font-medium">
      {title}
      <Select
        className="min-w-0 w-full bg-bg font-normal"
        aria-label={title}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        <option value="">Any</option>
        {choices.map((k) => (
          <option key={k} value={k}>
            {label(k)} ({options.get(k) ?? 0})
          </option>
        ))}
      </Select>
    </label>
  );
}

const blank = { cat: "", lic: "", stack: "", tag: "" };
export function FilterDialog({
  category,
  source,
  pool,
  itemNotes,
  onClose,
}: {
  category?: string;
  source?: string;
  pool: EntrySummary[];
  itemNotes?: Record<string, string>;
  onClose: () => void;
}) {
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState<Facets>({
    cat: category ? "" : (params.get("cat") ?? ""),
    lic: params.get("lic") ?? "",
    stack: params.get("stack") ?? "",
    tag: params.get("tag") ?? "",
  });
  const [query, setQuery] = useState("");
  const candidates = useMemo(
    () =>
      browseResults(
        {
          ...blank,
          q: params.get("q") ?? "",
          src: source ?? params.get("src") ?? "",
          live: liveOnly(params),
          zip: params.get("zip") === "1",
          sort: "",
          cat: category ?? "",
        },
        pool,
        itemNotes,
      ),
    [params, source, category, pool, itemNotes],
  );
  const counts = useMemo(() => filterCounts(candidates, draft), [candidates, draft]);
  const tags = Array.from(counts.tag)
    .filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort(([a, n], [b, m]) => m - n || a.localeCompare(b));
  function apply(button: HTMLButtonElement) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(draft)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page");
    button.closest("dialog")?.close();
    setParams(next, { replace: true });
  }
  return (
    <Modal title="Filters" onClose={onClose} className="w-[min(94vw,29rem)]">
      <div className="space-y-4">
        {!category && (
          <Choice
            title="Category"
            value={draft.cat}
            options={counts.cat}
            label={(key) => categories.find((c) => c.slug === key)?.name ?? key}
            change={(cat) => setDraft({ ...draft, cat })}
          />
        )}
        <div className="grid grid-cols-2 gap-3">
          <Choice
            title="License"
            value={draft.lic}
            options={counts.lic}
            label={(key) =>
              Object.hasOwn(LICENSE_LABEL, key) ? LICENSE_LABEL[key as License] : key
            }
            change={(lic) => setDraft({ ...draft, lic })}
          />
          <Choice
            title="Library stack"
            value={draft.stack ?? ""}
            options={counts.stack}
            label={stackLabel}
            change={(stack) => setDraft({ ...draft, stack })}
          />
        </div>
        <div className="space-y-2">
          <div className="flex h-7 items-center justify-between gap-3">
            <span className="font-medium">Tag</span>
            {draft.tag && (
              <button
                type="button"
                aria-label={"Clear tag " + draft.tag}
                onClick={() => setDraft({ ...draft, tag: "" })}
                className="inline-flex min-w-0 items-center gap-1 rounded-md bg-accent-soft px-2 py-1 text-xs text-accent-text cursor-pointer"
              >
                <span className="truncate">#{draft.tag}</span>
                <X size={14} className="shrink-0" />
              </button>
            )}
          </div>
          <div className="relative">
            <Search size={15} className="absolute top-3 left-3 text-muted-fg" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a tag…"
              aria-label="Find a tag"
              autoComplete="off"
              className="h-10 bg-bg pl-9"
            />
          </div>
          <fieldset
            className="h-[clamp(8rem,25dvh,15rem)] min-w-0 overflow-y-auto overscroll-contain rounded-lg border border-border p-1"
            key={query}
          >
            <legend className="sr-only">Tag</legend>
            {tags.map(([name, count]) => (
              <label
                key={name}
                className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-[.8125rem] has-checked:bg-accent-soft has-checked:text-accent-text hover:bg-muted"
              >
                <input
                  type="radio"
                  className="size-4 shrink-0 accent-accent-solid"
                  name="tag"
                  value={name}
                  checked={draft.tag === name}
                  onChange={() => setDraft({ ...draft, tag: name })}
                />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{name}</span>
                <span className="text-xs tabular-nums text-muted-fg">{count}</span>
              </label>
            ))}
            {!tags.length && (
              <p role="status" className="px-3 py-5 text-center text-muted-fg">
                {query ? "No matching tags. Try another word." : "No tags in these results."}
              </p>
            )}
          </fieldset>
        </div>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className="vault-control"
            onClick={() => {
              setDraft(blank);
              setQuery("");
            }}
          >
            Reset
          </button>
          <Button type="button" size="md" onClick={(e) => apply(e.currentTarget)}>
            <Check />
            <span aria-live="polite">
              Show {counts.results.toLocaleString("en-US")}{" "}
              {counts.results === 1 ? "result" : "results"}
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
