import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, PaintBucket } from "lucide-react";
import { gradientImage, readGradient } from "@/lib/gradient";
import { readPalette } from "@/lib/palette";
import { savedPalettes, useStore } from "@/lib/store";
import type { Viewport } from "@/lib/viewport";
import { ColorField } from "./color-field";
import { Modal } from "./modal";
import { Select } from "./ui/input";

type Props = {
  settings: Viewport;
  apply: (patch: Partial<Viewport>) => void;
};

function ColorDialog({ settings, apply, close }: Props & { close: () => void }) {
  const saved = useStore(savedPalettes);
  const [selected, setSelected] = useState("");
  const item = saved.find((row) => row.query === selected) ?? saved[0];
  const params = new URLSearchParams(item?.query);
  const palette = readPalette(params.get("palette"));
  const gradient = readGradient(params.get("gradient"));
  const { backdrop, dots } = settings;
  const [solid, setSolid] = useState(typeof backdrop === "string" ? backdrop : "#e6edff");
  const [accent, setAccent] = useState(false);
  function background(color: Viewport["backdrop"], showDots = false) {
    apply({ backdrop: color, dots: showDots });
  }
  return (
    <Modal title="Background and saved colors" onClose={close} className="w-[min(94vw,30rem)]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-initial-focus=""
            className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-pressed={!backdrop && !dots}
            onClick={() => background(undefined)}
          >
            Plain
          </button>
          <button
            type="button"
            className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-pressed={dots}
            onClick={() => background(undefined, true)}
          >
            Dotted
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-32 flex-1">
            <ColorField name="Solid background" color={solid} change={setSolid} compact />
          </div>
          <button type="button" className="vault-control" onClick={() => background(solid)}>
            Use solid
          </button>
        </div>
        <p className="text-xs leading-relaxed text-muted-fg">
          The background shows through transparent areas. Components keep their own surfaces.
        </p>
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Saved colors</h3>
            <Link
              to="/colors"
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-accent-text"
            >
              Open Color Lab <ArrowUpRight size={14} />
            </Link>
          </div>
          {palette ? (
            <>
              <Select
                className="w-full"
                value={item.query}
                aria-label="Saved colors"
                onChange={(e) => setSelected(e.target.value)}
              >
                {saved.map((row) => (
                  <option key={row.query} value={row.query}>
                    {row.name}
                  </option>
                ))}
              </Select>
              {gradient ? (
                <button
                  type="button"
                  className="grid w-full cursor-pointer gap-2 rounded-lg border border-border p-2 text-left text-xs font-medium"
                  onClick={() => background(gradient)}
                >
                  <span
                    className="h-16 rounded-md"
                    style={{ background: gradientImage(gradient) }}
                  />
                  Use gradient as background
                </button>
              ) : (
                <button
                  type="button"
                  className="vault-control w-full"
                  onClick={() => apply({ accent: palette.bg, ink: palette.fg })}
                >
                  <span
                    aria-hidden
                    className="rounded-md px-2 py-1 text-sm font-semibold"
                    style={{ background: palette.bg, color: palette.fg }}
                  >
                    Aa
                  </span>
                  Use accent and text
                </button>
              )}
              <div className="flex flex-wrap gap-2" role="group" aria-label="Apply swatch as">
                <button
                  type="button"
                  className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
                  aria-pressed={!accent}
                  onClick={() => setAccent(false)}
                >
                  Background
                </button>
                <button
                  type="button"
                  className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
                  aria-pressed={accent}
                  onClick={() => setAccent(true)}
                >
                  Accent
                </button>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(4.8rem,1fr))] gap-2">
                {[...new Set(gradient?.colors ?? [palette.bg, palette.fg, ...palette.colors])].map(
                  (color) => (
                    <button
                      type="button"
                      key={color}
                      className="grid cursor-pointer gap-1 rounded-lg border border-border p-1.5 font-mono text-xs aria-pressed:border-fg"
                      aria-label={"Use " + color + " as " + (accent ? "accent" : "background")}
                      aria-pressed={color === (accent ? settings.accent : backdrop)}
                      onClick={() =>
                        accent ? apply({ accent: color, ink: undefined }) : background(color)
                      }
                    >
                      <span className="h-7 rounded" style={{ backgroundColor: color }} />
                      {color}
                    </button>
                  ),
                )}
              </div>
              <p className="text-xs text-muted-fg">
                Accent colors apply to components that use shared accent tokens.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-fg">
              Save a palette or gradient in Color Lab to use it here.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function PlaygroundColors({ settings, apply }: Props) {
  const [open, setOpen] = useState(false);
  const { backdrop } = settings;
  const label = "Background and saved colors";
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        className="vault-icon sm:w-auto sm:px-2 text-xs font-medium"
        onClick={() => setOpen(true)}
      >
        {backdrop ? (
          <span
            className="size-5 rounded-md ring-1 ring-border"
            style={{
              background: typeof backdrop === "string" ? backdrop : gradientImage(backdrop),
            }}
          />
        ) : (
          <PaintBucket size={16} />
        )}
        <span className="hidden sm:inline">Background</span>
      </button>
      {open && (
        <ColorDialog
          settings={settings}
          close={() => setOpen(false)}
          apply={(patch) => {
            apply(patch);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
