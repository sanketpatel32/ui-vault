import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Palette, Trash2, Undo2 } from "lucide-react";
import { savedPalettes, savePalette, useStore, type NamedQuery } from "@/lib/store";
import { readPalette, paletteCSS } from "@/lib/palette";
import { gradientCSS, gradientImage, readGradient } from "@/lib/gradient";
import { LibraryBackup } from "@/components/library-backup";
import { SaveColors } from "@/components/save-colors";
import { CopyButton } from "@/components/copy-button";
import { EmptyState } from "@/components/empty-state";

function ColorCard({ item, remove }: { item: NamedQuery; remove: () => void }) {
  const params = new URLSearchParams(item.query);
  const palette = readPalette(params.get("palette"))!;
  const gradient = readGradient(params.get("gradient"));
  const colors =
    gradient?.colors ?? (palette.colors.length ? palette.colors : [palette.bg, palette.fg]);
  const css = gradient ? gradientCSS(gradient) : paletteCSS(palette.colors, palette.bg, palette.fg);
  const link = new URL(import.meta.env.BASE_URL + "colors", window.location.origin);
  link.search = item.query;
  return (
    <article className="@container flex min-w-0 flex-col rounded-2xl border border-border bg-panel p-3">
      <Link
        to={"/colors?" + item.query}
        className="grid gap-3 rounded-lg"
        aria-label={"Open " + item.name}
      >
        <span
          aria-hidden="true"
          className="flex h-28 overflow-hidden rounded-xl ring-1 ring-inset ring-border"
          style={gradient ? { backgroundImage: gradientImage(gradient) } : undefined}
        >
          {!gradient &&
            colors.map((color, index) => (
              <span key={index} className="flex-1" style={{ backgroundColor: color }} />
            ))}
        </span>
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-lg font-semibold ring-1 ring-border"
            style={{
              backgroundColor: palette.bg,
              color: palette.fg,
              ...(gradient
                ? { backgroundImage: gradientImage(gradient), color: gradient.text }
                : {}),
            }}
          >
            Aa
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold [overflow-wrap:anywhere]">{item.name}</h2>
            <p className="text-xs text-muted-fg">
              {gradient
                ? gradient.shape === "linear"
                  ? "Linear gradient"
                  : "Radial gradient"
                : "Palette"}{" "}
              · {colors.length} {colors.length === 1 ? "color" : "colors"}
            </p>
          </div>
          <ArrowUpRight size={16} className="shrink-0 text-muted-fg" />
        </div>
      </Link>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
        <CopyButton
          text={css}
          label="Copy CSS"
          className="min-w-0 flex-1 gap-1 px-1.5 pointer-coarse:min-h-11 @max-[18rem]:[&_svg]:hidden"
          showLabel
        />
        <CopyButton
          text={link.href}
          label="Copy link"
          className="min-w-0 flex-1 gap-1 px-1.5 pointer-coarse:min-h-11 @max-[18rem]:[&_svg]:hidden"
          showLabel
        />
        <div className="ml-auto flex items-center gap-1.5">
          <SaveColors query={item.query} compact />
          <button
            type="button"
            className="vault-icon pointer-coarse:size-11"
            aria-label={"Remove " + item.name}
            onClick={remove}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function SavedColors() {
  const [params, setParams] = useSearchParams();
  const saved = useStore(savedPalettes);
  const [undo, setUndo] = useState<NamedQuery>();
  const [error, setError] = useState("");
  const undoButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const text = params.get("q")?.trim().toLowerCase() ?? "";
  const visible = saved.filter(
    ({ name, query }) =>
      name.toLowerCase().includes(text) || query.includes(text.replace(/^#/, "")),
  );
  return (
    <div className="space-y-5">
      <Link to="/colors" className="inline-flex min-h-9 items-center gap-1.5 text-sm text-muted-fg">
        <ArrowLeft size={16} />
        Color Lab
      </Link>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Saved colors</h1>
          <p role="status" className="mt-1.5 text-sm text-muted-fg">
            {visible.length} of {saved.length} ·{" "}
            {savedPalettes.isTemporary()
              ? "Temporary storage. Back up before reloading."
              : "Stored in this browser"}
          </p>
        </div>
        <LibraryBackup />
      </header>
      {undo && !saved.some((row) => row.query === undo.query) && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-panel p-3 text-sm">
          <p role="status" className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere]">
            Removed {undo.name}.
          </p>
          <button
            ref={undoButton}
            className="vault-control"
            type="button"
            onClick={() => {
              try {
                savePalette(undo.query, undo.name);
                setUndo(undefined);
                requestAnimationFrame(() =>
                  (
                    list.current?.querySelector<HTMLAnchorElement>("article a") ??
                    document.getElementById("main")
                  )?.focus(),
                );
                setError("");
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          >
            <Undo2 size={15} />
            Undo
          </button>
          {error && (
            <p role="alert" className="w-full text-warning-text">
              {error}
            </p>
          )}
        </div>
      )}
      {visible.length ? (
        <div ref={list} className="entry-grid">
          {visible.map((item) => (
            <ColorCard
              key={item.query}
              item={item}
              remove={() => {
                savedPalettes.replace(
                  savedPalettes.getSnapshot().filter((row) => row.query !== item.query),
                );
                setUndo(item);
                requestAnimationFrame(() => undoButton.current?.focus());
                setError("");
              }}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Palette />}
          title={saved.length ? "No matching colors" : "Save a palette or gradient"}
          description={
            saved.length
              ? "Search by name or hex color."
              : "Open Color Lab to keep colors from a component or a local image."
          }
          action={
            saved.length ? (
              <button type="button" className="vault-control" onClick={() => setParams({})}>
                Clear search
              </button>
            ) : (
              <Link to="/colors" className="vault-control">
                Open Color Lab
              </Link>
            )
          }
        />
      )}
    </div>
  );
}
