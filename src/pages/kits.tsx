import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Eye,
  Play,
  RotateCcw,
} from "lucide-react";
import { kits, type Kit } from "@/data/kits";
import type { EntrySummary } from "@/data";
import { kitParams, readKit } from "@/lib/kit-builder";
import { KitPicker } from "@/components/kit-picker";
import { entryById, sourceById } from "@/lib/registry";
import { SourceBadge } from "@/components/source-badge";
import { CopyButton } from "@/components/copy-button";
import { ExportButton } from "@/components/export-button";
import { EmptyState } from "@/components/empty-state";
import { QuickView } from "@/components/quick-view";
import { EditCollection } from "./collections";

function KitArt({ kit, covers = kit.picks.map(([id]) => id) }: { kit: Kit; covers?: string[] }) {
  return (
    <div className="kit-art" aria-hidden style={{ backgroundColor: kit.tint }}>
      {covers.slice(0, 3).map((id) => (
        <img
          key={id}
          src={import.meta.env.BASE_URL + "covers/" + id + ".webp"}
          alt=""
          width="540"
          height="292"
        />
      ))}
    </div>
  );
}

export function Kits() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q")?.trim().toLowerCase() ?? "";
  const results = kits.filter((kit) =>
    [kit.name, kit.description, ...kit.picks.map(([id]) => entryById.get(id)?.name)].some((t) =>
      t?.toLowerCase().includes(q),
    ),
  );
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Starter kits</h1>
        <p className="mt-2 text-sm text-muted-fg">
          Choose a screen, swap components and share your own kit.
        </p>
      </header>
      {results.length ? (
        <div className="entry-grid">
          {results.map((kit) => (
            <Link key={kit.slug} to={"/kits/" + kit.slug} className="entry-card overflow-clip">
              <KitArt kit={kit} />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold tracking-tight">{kit.name}</h2>
                  <ArrowUpRight size={18} className="text-muted-fg" />
                </div>
                <p className="text-sm leading-relaxed text-muted-fg">{kit.description}</p>
                <p className="mt-auto flex items-center gap-2 pt-2 text-xs font-medium text-muted-fg">
                  <span className="size-1.5 rounded-full bg-accent-text" />
                  {kit.picks.length} live components
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching kits"
          description="Try a screen or component name."
          action={
            <button type="button" className="vault-control" onClick={() => setParams({})}>
              Clear search
            </button>
          }
        />
      )}
    </div>
  );
}

export function KitDetail() {
  const { slug } = useParams();
  const kit = kits.find((k) => k.slug === slug);
  if (!kit)
    return (
      <EmptyState
        title="Unknown starter kit"
        description="This kit isn’t in the catalog."
        action={
          <Link className="vault-control" to="/kits">
            Browse starter kits
          </Link>
        }
      />
    );
  return <KitBuilder key={kit.slug} kit={kit} />;
}

function KitBuilder({ kit }: { kit: Kit }) {
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<number>();
  const [swap, setSwap] = useState<number>();
  const { items, selected: selection, invalid } = readKit(kit, params);
  const all = items.length === selection.length;
  const current = kitParams(kit, items, selection);
  const url = new URL(import.meta.env.BASE_URL + "kits/" + kit.slug, window.location.origin);
  url.search = current.toString();
  const originals = kit.picks.map(([id]) => entryById.get(id)!);
  const covers = selection.filter((item) => item.thumbnail).map((item) => item.id);

  function update(selected: EntrySummary[], next = items) {
    setParams(kitParams(kit, next, selected), { replace: true, state: { keepScroll: true } });
  }
  function replaceItem(index: number, entry: EntrySummary) {
    const next = items.map((item, i) => (i === index ? entry : item));
    update([...selection, entry], next);
    setSwap(undefined);
  }
  return (
    <div className="space-y-5">
      <Link
        className="inline-flex items-center gap-1 text-sm text-muted-fg hover:text-fg"
        to="/kits"
      >
        <ArrowLeft size={15} />
        Starter kits
      </Link>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{kit.name}</h1>
        <p className="mt-2 text-sm text-muted-fg">{kit.description}</p>
      </header>
      {invalid && (
        <p role="status" className="text-sm text-warning-text">
          Some choices are unavailable. Check the remaining components before saving.
        </p>
      )}
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="hidden text-base font-semibold tracking-tight md:block">Components</h2>
            <button
              type="button"
              className="vault-control md:hidden"
              onClick={() => {
                document.getElementById("kit-selection")?.focus();
              }}
            >
              {selection.length} selected
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              className="cursor-pointer rounded-md px-2 py-1.5 text-[.8125rem] font-medium text-accent-text hover:bg-accent-soft"
              onClick={() => update(all ? [] : items)}
            >
              {all ? "Clear selection" : "Select all"}
            </button>
          </div>
          <div className="divide-y divide-border rounded-xl border border-border bg-panel px-3 sm:px-4">
            {items.map((e, i) => (
              <div key={kit.picks[i][0]} className="flex items-center gap-2 sm:gap-3">
                <label className="grid min-h-12 min-w-7 cursor-pointer place-items-center">
                  <input
                    type="checkbox"
                    className="size-4 cursor-pointer accent-accent-solid"
                    aria-label={"Include " + e.name}
                    checked={selection.includes(e)}
                    onChange={(ev) =>
                      update(
                        ev.target.checked
                          ? [...selection, e]
                          : selection.filter((item) => item !== e),
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={"Quick view — " + e.name + " from " + sourceById.get(e.source)?.name}
                  className="group flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-xl py-4 text-left"
                  onClick={() => setView(i)}
                >
                  {e.thumbnail && (
                    <img
                      className="hidden aspect-[1.7] w-[23%] max-w-36 rounded-lg object-cover ring-1 ring-border sm:block"
                      src={import.meta.env.BASE_URL + "covers/" + e.id + ".webp"}
                      alt=""
                    />
                  )}
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[.9375rem] font-semibold tracking-tight group-hover:text-accent-text">
                        {e.name}
                      </span>
                      <SourceBadge source={e.source} className="text-xs font-normal" />
                    </span>
                    <span className="mt-1 block text-[.8125rem] leading-relaxed text-muted-fg">
                      {kit.picks[i][0] === e.id
                        ? kit.picks[i][1]
                        : "Replaces " +
                          originals[i].name +
                          " from " +
                          sourceById.get(originals[i].source)!.name}
                    </span>
                  </span>
                  <Eye size={16} className="shrink-0 text-muted-fg group-hover:text-accent-text" />
                </button>
                <button
                  type="button"
                  className="vault-control shrink-0 max-sm:px-2"
                  aria-haspopup="dialog"
                  aria-label={"Swap " + e.name}
                  title={"Swap " + e.name}
                  onClick={() => setSwap(i)}
                >
                  <ArrowLeftRight size={15} />
                  <span className="hidden lg:inline">Swap</span>
                </button>
              </div>
            ))}
          </div>
        </section>
        <aside
          id="kit-selection"
          tabIndex={-1}
          aria-label="Kit selection"
          className="overflow-clip rounded-xl border border-border bg-panel md:sticky md:top-24"
        >
          {covers.length > 0 && (
            <div className="hidden md:block">
              <KitArt kit={kit} covers={covers} />
            </div>
          )}
          <div className="grid gap-2 p-4 sm:p-5">
            <h2 role="status" className="mb-2 text-base font-semibold tracking-tight">
              {selection.length} of {items.length} selected
            </h2>
            {selection.length ? (
              <>
                <EditCollection initialIds={selection.map((e) => e.id)} initialName={kit.name} />
                <CopyButton label="Copy install commands" entries={selection} showLabel />
                <Link
                  to={{
                    pathname: "/",
                    search: new URLSearchParams({
                      pick: selection.map((e) => e.id).join(","),
                      view: "live",
                    }).toString(),
                  }}
                  className="vault-control"
                >
                  <Play size={15} /> Try selected demos
                </Link>
                <ExportButton kitLink={url.href} items={selection} />
              </>
            ) : (
              <p className="text-sm text-muted-fg">Select components to save, install or share.</p>
            )}
            {(current.size > 0 || invalid) && (
              <Link to={"/kits/" + kit.slug} className="vault-control">
                <RotateCcw size={14} /> Reset kit
              </Link>
            )}
          </div>
        </aside>
      </div>
      {swap !== undefined && (
        <KitPicker
          current={items[swap]}
          original={originals[swap]}
          reserved={
            new Set([
              ...items.map((e) => e.id),
              ...kit.picks.filter((_, i) => i !== swap).map(([id]) => id),
            ])
          }
          onPick={(entry) => replaceItem(swap, entry)}
          onClose={() => setSwap(undefined)}
        />
      )}
      {view !== undefined && (
        <QuickView items={items} start={view} onClose={() => setView(undefined)} />
      )}
    </div>
  );
}
