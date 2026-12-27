import { useState } from "react";
import { Search } from "lucide-react";
import { entries, type EntrySummary } from "@/data";
import { alternativesFor } from "@/lib/alternatives";
import { categoryBySlug, sourceById } from "@/lib/registry";
import { searchEntries } from "@/lib/search";
import { useTheme } from "@/lib/theme";
import { DemoFrame } from "./demo-frame";
import { Modal } from "./modal";
import { Button } from "./ui/button";

export function KitPicker({
  current,
  original,
  reserved,
  onPick,
  onClose,
}: {
  current: EntrySummary;
  original: EntrySummary;
  reserved: Set<string>;
  onPick: (item: EntrySummary) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [choice, setChoice] = useState<EntrySummary>();
  const theme = useTheme();
  const related = !query.trim();
  const matches = related
    ? [
        ...new Set([
          original,
          ...alternativesFor(original),
          ...entries.filter((e) => e.category === original.category),
        ]),
      ]
    : searchEntries(query, entries.length);
  const results = matches.filter((item) => item.previewKey && !reserved.has(item.id));
  const demo = choice ?? current;
  const label = (item: EntrySummary) => sourceById.get(item.source)!.name + " · " + item.name;
  return (
    <Modal
      title={"Replace " + current.name}
      onClose={onClose}
      className="w-[min(96vw,52rem)] p-4 sm:p-6"
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="min-w-0">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-border bg-bg px-3 focus-within:border-ring">
            <Search size={16} className="shrink-0 text-muted-fg" />
            <input
              type="search"
              data-initial-focus=""
              autoComplete="off"
              value={query}
              aria-label="Search all live demos"
              placeholder="Search all live demos"
              onChange={(event) => {
                setQuery(event.target.value);
                setChoice(undefined);
              }}
              className="w-full min-w-0 bg-transparent text-base outline-none sm:text-sm"
            />
          </label>
          <p className="my-2 text-xs text-muted-fg" role="status">
            {related ? categoryBySlug.get(original.category)?.name : "Search results"} ·{" "}
            {results.length}
          </p>
          <div
            key={query}
            className="max-h-[22dvh] overflow-y-auto overscroll-contain rounded-xl border border-border md:max-h-[min(48dvh,22rem)]"
          >
            {results.length ? (
              results.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-3 border-b border-border px-3 py-2.5 last:border-0 has-checked:bg-accent-soft"
                >
                  <input
                    type="radio"
                    className="size-4 shrink-0 cursor-pointer accent-accent-solid"
                    name="replacement"
                    aria-label={label(item) + (item === original ? " (original)" : "")}
                    checked={item === choice}
                    onChange={() => setChoice(item)}
                  />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <span className="block text-sm font-medium">{item.name}</span>
                    <span className="text-xs text-muted-fg">
                      {sourceById.get(item.source)!.name}
                      {item === original && " · Original"}
                    </span>
                  </span>
                </label>
              ))
            ) : (
              <p className="p-4 leading-relaxed text-muted-fg">
                No other live demos here. Try another name or library.
              </p>
            )}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div className="text-sm font-medium [overflow-wrap:anywhere]" role="status">
            <span className="text-muted-fg">{choice ? "Preview" : "Current"} · </span>
            {label(demo)}
          </div>
          <DemoFrame
            key={demo.id}
            name={demo.name}
            previewKey={demo.previewKey!}
            theme={theme}
            className="block h-[clamp(9rem,28dvh,18rem)] w-full rounded-xl border border-border md:min-h-64 md:flex-1"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" disabled={!choice} onClick={() => choice && onPick(choice)}>
              Use component
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
