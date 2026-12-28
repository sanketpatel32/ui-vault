import { useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, LayoutGrid, Search } from "lucide-react";
import type { EntrySummary } from "@/data";
import { filterIndicators, indicators } from "@/lib/loading-lab";
import { sourceById } from "@/lib/registry";
import { cn } from "@/lib/utils";
import { Modal } from "./modal";
import SpinnerCover from "./spinner-cover";
import { Input, Select } from "./ui/input";

const pageSize = 24;
const libraries = [...new Set(indicators.map((entry) => entry.source))].map((id) => ({
  id,
  name: sourceById.get(id)!.name,
  count: indicators.filter((entry) => entry.source === id).length,
}));

function PickerDialog({
  current,
  choose,
  close,
}: {
  current: string;
  choose: (id: string) => void;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("");
  const [page, setPage] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const matches = filterIndicators(query, source);
  const start = page * pageSize;
  const shown = matches.slice(start, start + pageSize);

  return (
    <Modal title="Choose an indicator" onClose={close} className="w-[min(94vw,52rem)] p-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1 basis-56">
          <Search size={16} className="pointer-events-none absolute left-3 top-3 text-muted-fg" />
          <Input
            ref={search}
            type="search"
            data-initial-focus=""
            value={query}
            placeholder="Search dots, wave, text…"
            aria-label="Search indicators"
            className="h-10 pl-9 text-base sm:text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && shown.length) {
                e.preventDefault();
                choose(shown[0].id);
              }
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <Select
          aria-label="Indicator library"
          className="h-10 w-full sm:w-auto"
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All libraries ({indicators.length})</option>
          {libraries.map(({ id, name, count }) => (
            <option key={id} value={id}>
              {name} ({count})
            </option>
          ))}
        </Select>
      </div>
      <div className="my-2 flex min-h-10 items-center justify-between gap-2">
        <span role="status" className="text-sm text-muted-fg tabular-nums">
          {shown.length ? (
            <>
              {start + 1}–{start + shown.length} of {matches.length}
            </>
          ) : (
            "No indicators found"
          )}
        </span>
        {matches.length > pageSize && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="vault-icon disabled:opacity-40"
              disabled={page === 0}
              aria-label="Previous indicators"
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className="vault-icon disabled:opacity-40"
              disabled={start + pageSize >= matches.length}
              aria-label="Next indicators"
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
      <div
        key={page + "-" + source + "-" + query}
        className="h-[clamp(12rem,calc(85dvh-14rem),31rem)] overflow-y-auto overscroll-contain p-1"
      >
        {shown.length ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 sm:gap-3">
            {shown.map((item) => (
              <IndicatorTile
                key={item.id}
                item={item}
                active={current === item.id}
                choose={choose}
              />
            ))}
          </div>
        ) : (
          <div className="grid h-full place-content-center justify-items-center gap-3 text-center text-muted-fg">
            Try a different name or library.
            <button
              className="vault-control"
              type="button"
              onClick={() => {
                setQuery("");
                setSource("");
                search.current?.focus();
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function IndicatorTile({
  item,
  active,
  choose,
}: {
  item: EntrySummary;
  active: boolean;
  choose: (id: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      className={cn(
        "relative flex min-w-0 cursor-pointer flex-col rounded-xl border border-border bg-bg p-1 text-left",
        active && "border-accent-solid bg-accent-soft",
      )}
      onClick={() => choose(item.id)}
      aria-pressed={active}
    >
      <span className="grid w-full aspect-[1.85] place-items-center overflow-hidden rounded-lg bg-[#101114] text-xs text-zinc-300">
        {item.source === "loadingdev" ? (
          <SpinnerCover id={item.id} tile={36} />
        ) : item.thumbnail && !failed ? (
          <img
            src={import.meta.env.BASE_URL + "covers/" + item.id + ".webp"}
            alt=""
            loading="lazy"
            className="size-full object-contain"
            onError={() => setFailed(true)}
          />
        ) : (
          "No image"
        )}
      </span>
      {active && (
        <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-accent-solid text-accent-fg">
          <Check size={15} />
        </span>
      )}
      <span className="line-clamp-2 px-1.5 pt-2 text-[.8125rem] font-medium [overflow-wrap:anywhere]">
        {item.name.replace(" Loader:", " ·")}
      </span>
      <span className="mt-auto px-1.5 pb-1.5 pt-0.5 text-xs text-muted-fg">
        {sourceById.get(item.source)!.name}
      </span>
    </button>
  );
}

export function IndicatorPicker({
  current,
  onSelect,
}: {
  current: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  return (
    <>
      <button
        className="vault-control"
        type="button"
        ref={trigger}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <LayoutGrid size={15} /> Browse {indicators.length}
      </button>
      {open && (
        <PickerDialog
          current={current}
          choose={(id) => {
            close();
            if (id !== current) onSelect(id);
          }}
          close={close}
        />
      )}
    </>
  );
}
