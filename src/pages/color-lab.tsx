import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRightLeft,
  ArrowUpRight,
  Check,
  Download,
  ImageUp,
  Pipette,
  RotateCcw,
} from "lucide-react";
import { entries } from "@/data";
import { sourceById } from "@/lib/registry";
import { accentPair, contrast, formatContrast, parseHex, type Hex } from "@/lib/accent";
import { SaveColors } from "@/components/save-colors";
import { savedPalettes, useStore } from "@/lib/store";
import { ColorField } from "@/components/color-field";
import { gradientImage, readGradient, type Gradient } from "@/lib/gradient";
import { ReadablePairs } from "@/components/readable-pairs";
import {
  contrastFixes,
  hexPixel,
  imagePalette,
  paletteCSS,
  paletteKey,
  readPalette,
} from "@/lib/palette";
import { downloadText } from "@/lib/download";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/modal";
import { DemoFrame } from "@/components/demo-frame";
import { useTheme } from "@/lib/theme";
import { Select } from "@/components/ui/input";

const GradientEditor = lazy(() => import("@/components/gradient-editor"));

const covers = entries
  .filter((e) => e.thumbnail && e.previewKey)
  .sort((a, b) => (a.cover ?? Infinity) - (b.cover ?? Infinity) || a.name.localeCompare(b.name));

const examples = entries.filter((item) => item.previewKey && item.tags.includes("accent"));

function AccentPreview({ bg, fg, close }: { bg: Hex; fg: Hex; close: () => void }) {
  const [id, setId] = useState(examples[0].id);
  const theme = useTheme();
  const demo = examples.find((e) => e.id === id)!;
  return (
    <Modal title="Try as accent" onClose={close} className="w-[min(92vw,32rem)]">
      <div className="space-y-4">
        <Select
          className="w-full bg-bg"
          aria-label="Accent example"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {examples.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {sourceById.get(item.source)?.name}
            </option>
          ))}
        </Select>
        <DemoFrame
          key={id}
          name={demo.name}
          previewKey={demo.previewKey!}
          theme={theme}
          accent={bg}
          accentInk={fg}
          className="h-52 w-full rounded-xl border border-border"
        />
        <p className="text-xs text-muted-fg">
          Opens your color pair in a new tab so you can keep sampling here.
        </p>
        <Link
          className="vault-control"
          target="_blank"
          rel="noopener"
          to={"/playground/" + id + "?" + new URLSearchParams({ accent: bg, ink: fg, theme })}
        >
          Open playground
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </Modal>
  );
}

function readable(hex: Hex) {
  return parseHex(accentPair(hex)!.ink)!;
}

function ImageSampler({
  url,
  onColors,
  pick,
}: {
  url: string;
  onColors: (values: Hex[]) => void;
  pick: (color: Hex) => void;
}) {
  const [point, setPoint] = useState<{ x: number; y: number }>();
  const [message, setMessage] = useState("Reading colors…");
  function analyze(image: HTMLImageElement) {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 200 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    try {
      if (!ctx) throw Error();
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const colors = imagePalette(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
      onColors(colors);
      setMessage(colors.length ? "" : "No opaque colors found. Try another image.");
    } catch {
      setMessage("Couldn’t read this image. Try a PNG or JPEG.");
      onColors([]);
    }
  }
  function sample(button: HTMLButtonElement, x: number, y: number) {
    const img = button.querySelector("img");
    if (!img?.naturalWidth) return;
    const px = Math.max(0, Math.min(img.naturalWidth - 1, Math.floor(img.naturalWidth * x)));
    const py = Math.max(0, Math.min(img.naturalHeight - 1, Math.floor(img.naturalHeight * y)));
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, px, py, 1, 1, 0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    setPoint({ x: (px + 0.5) / img.naturalWidth, y: (py + 0.5) / img.naturalHeight });
    if (a !== 255) {
      setMessage("This pixel is transparent. Choose a solid color.");
      return;
    }
    const hex = hexPixel(r, g, b);
    pick(hex);
    setMessage("Picked " + hex + " at " + px + ", " + py);
  }
  function click(e: MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    sample(
      e.currentTarget,
      e.detail ? (e.clientX - rect.left) / rect.width : (point?.x ?? 0.5),
      e.detail ? (e.clientY - rect.top) / rect.height : (point?.y ?? 0.5),
    );
  }
  return (
    <>
      <div className="grid min-h-48 place-items-center overflow-clip rounded-xl bg-bg">
        <button
          type="button"
          className="relative max-w-full cursor-crosshair overflow-clip rounded-lg focus-visible:-outline-offset-2"
          aria-label="Sample a pixel. Use the arrow keys to move."
          onClick={click}
          onKeyDown={(e) => {
            const img = e.currentTarget.querySelector("img");
            if (
              !img?.naturalWidth ||
              !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
            )
              return;
            e.preventDefault();
            const step = e.shiftKey ? 10 : 1;
            sample(
              e.currentTarget,
              (point?.x ?? 0.5) +
                (step * (Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"))) /
                  img.naturalWidth,
              (point?.y ?? 0.5) +
                (step * (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp"))) /
                  img.naturalHeight,
            );
          }}
        >
          <img
            alt=""
            draggable={false}
            src={url}
            onLoad={(e) => analyze(e.currentTarget)}
            onError={() => {
              setMessage("Couldn’t load this image. Choose another.");
              onColors([]);
            }}
            className="block max-h-[min(46dvh,26rem)] w-auto max-w-full"
          />
          {point && (
            <span
              aria-hidden
              className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ring-2 ring-black"
              style={{ left: point.x * 100 + "%", top: point.y * 100 + "%" }}
            />
          )}
        </button>
      </div>
      <p role="status" className="text-xs leading-relaxed text-muted-fg">
        {message || "Select a pixel or a swatch. Arrow keys move one pixel, Shift moves ten."}
      </p>
    </>
  );
}

export default function ColorLab() {
  const [params, setParams] = useSearchParams();
  const saved = useStore(savedPalettes);
  const entry = covers.find((e) => e.id === params.get("cover")) ?? covers[0];
  const shared = readPalette(params.get("palette"));
  const [gradient, setGradient] = useState(() =>
    shared ? readGradient(params.get("gradient")) : undefined,
  );
  const [editing, setEditing] = useState(!!gradient);
  const [testing, setTesting] = useState(false);
  const [local, setLocal] = useState<string>();
  const [error, setError] = useState("");
  const [palette, setPalette] = useState<Hex[]>(shared?.colors ?? []);
  const [bg, setBg] = useState<Hex>(shared?.bg ?? "#386bea");
  const [ink, setInk] = useState<Hex | undefined>(shared?.fg);
  const [goal, setGoal] = useState(4.5);
  const [undo, setUndo] = useState<{ bg: Hex; ink?: Hex }>();
  const result = useRef<HTMLOutputElement>(null);
  const [target, setTarget] = useState<"Background" | "Text">("Background");
  const fg = ink ?? readable(bg);
  const active = target === "Background" ? bg : fg;
  const ratio = contrast(fg, bg);
  const fixes = contrastFixes(bg, fg, goal);
  const css = paletteCSS(palette, bg, fg);
  const link = new URL(import.meta.env.BASE_URL + "colors", window.location.origin);
  link.searchParams.set("palette", paletteKey(bg, fg, palette));
  const starter: Gradient = {
    shape: "linear",
    angle: 115,
    text: fg,
    target: goal,
    colors: palette.length > 1 ? palette : [bg, fg],
  };
  const url = local ?? import.meta.env.BASE_URL + "covers/" + entry.id + ".webp";
  useEffect(
    () => () => {
      if (local) URL.revokeObjectURL(local);
    },
    [local],
  );

  function load(file: File) {
    if (
      !["image/png", "image/jpeg", "image/webp", "image/avif"].includes(file.type) ||
      file.size > 12 * 1024 * 1024
    ) {
      setError("Choose a PNG, JPEG, WebP or AVIF up to 12 MB.");
      return;
    }
    setError("");
    setPalette([]);
    setGradient(undefined);
    setEditing(false);
    setLocal(URL.createObjectURL(file));
  }
  useEffect(() => {
    function paste(e: ClipboardEvent) {
      if (document.querySelector("dialog[open]")) return;
      const file = e.clipboardData?.files[0];
      if (file?.type.startsWith("image/")) {
        e.preventDefault();
        load(file);
      }
    }
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, []);

  function changePair(background: Hex, text?: Hex, adjustment = false) {
    setUndo(adjustment ? { bg, ink } : undefined);
    setBg(background);
    setInk(text);
  }
  function pick(color: Hex) {
    if (target === "Background") changePair(color, ink);
    else changePair(bg, color);
  }
  function loadColors(colors: Hex[]) {
    setPalette(colors);
    if (colors.length) {
      setTarget("Background");
      changePair(colors[1] ?? colors[0]);
    }
  }
  function chooseCover(id: string) {
    setError("");
    if (shared || local || entry.id !== id) setPalette([]);
    setGradient(undefined);
    setLocal(undefined);
    setParams({ cover: id }, { replace: true, state: { keepScroll: true } });
  }
  return (
    <div className="@container space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Color Lab</h1>
          <p className="mt-1.5 text-sm text-muted-fg">
            Pick colors from a preview or paste a screenshot. Images stay in your browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="vault-control" to="/colors/saved">
            Saved colors ({saved.length})
          </Link>
          <label className="vault-control relative overflow-hidden focus-within:ring-2 focus-within:ring-ring">
            <ImageUp size={16} />
            Open image
            <input
              type="file"
              aria-label="Open image"
              accept="image/png,image/webp,image/jpeg,image/avif"
              className="absolute inset-0 w-full cursor-pointer opacity-0"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) load(f);
                e.currentTarget.value = "";
              }}
            />
          </label>
        </div>
      </header>
      {params.has("palette") && !shared && !local && (
        <p className="text-sm text-warning-text" role="alert">
          Invalid palette link. Showing a catalog preview instead.
        </p>
      )}
      {error && (
        <p className="text-sm text-warning-text" role="alert">
          {error}
        </p>
      )}
      <div className="grid items-start gap-5 @min-[800px]:grid-cols-[minmax(0,1.55fr)_minmax(22rem,1fr)]">
        <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-panel p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <Select
              className="min-w-0 max-w-full flex-1 bg-bg"
              aria-label="Reference image"
              value={local ? "local" : shared ? "shared" : entry.id}
              onChange={(e) => chooseCover(e.target.value)}
            >
              {shared && !local && (
                <option value="shared" disabled>
                  Shared palette
                </option>
              )}
              {local && (
                <option value="local" disabled>
                  Local image
                </option>
              )}
              {covers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {sourceById.get(item.source)?.name}
                </option>
              ))}
            </Select>
            {local && (
              <button
                type="button"
                className="vault-icon"
                onClick={() => chooseCover(entry.id)}
                aria-label="Return to preview"
              >
                <RotateCcw size={16} />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[.8125rem]">
            <h2 className="flex items-center gap-2 font-medium">
              <Pipette size={15} />
              Pick for
            </h2>
            <div
              className="flex gap-1 rounded-lg border border-border p-1"
              role="group"
              aria-label="Pick a color for"
            >
              {(["Background", "Text"] as const).map((slot) => (
                <button
                  className="min-h-8 cursor-pointer rounded-md px-2.5 font-medium text-muted-fg aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
                  key={slot}
                  type="button"
                  aria-pressed={target === slot}
                  onClick={() => setTarget(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
          {shared && !local ? (
            <p className="text-sm leading-relaxed text-muted-fg">
              Shared colors only. Choose a catalog cover or open an image to start a new palette.
            </p>
          ) : (
            <ImageSampler key={url} url={url} pick={pick} onColors={loadColors} />
          )}
          {palette.length > 0 && (
            <div
              role="group"
              aria-label="Extracted palette"
              className="grid grid-cols-3 gap-2 @min-[740px]:grid-cols-6"
            >
              {palette.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => pick(color)}
                  aria-pressed={color === active}
                  aria-label={"Use " + color + " for " + target}
                  className="grid min-w-0 cursor-pointer gap-1.5 rounded-lg text-center font-mono text-[.6875rem] text-muted-fg"
                >
                  <span
                    className="grid h-14 place-items-center rounded-lg ring-1 ring-inset ring-black/10 dark:ring-white/10"
                    style={{
                      backgroundColor: color,
                      color: CSS.supports("color", "contrast-color(red)")
                        ? "contrast-color(" + color + ")"
                        : readable(color),
                    }}
                  >
                    {active === color && <Check size={18} />}
                  </span>
                  {color}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className="vault-control w-full min-h-11"
            aria-haspopup="dialog"
            onClick={() => setEditing(true)}
          >
            <span
              aria-hidden="true"
              className="h-5 w-14 rounded-md ring-1 ring-border"
              style={{ backgroundImage: gradientImage(gradient ?? starter) }}
            />
            {gradient ? "Edit gradient" : "Create gradient"} <ArrowUpRight size={15} />
          </button>
          {editing && (
            <Suspense
              fallback={
                <p role="status" className="text-sm text-muted-fg">
                  Opening gradient editor…
                </p>
              }
            >
              <GradientEditor
                initial={gradient ?? starter}
                starter={starter}
                paletteLink={link.href}
                close={(draft) => {
                  setGradient(draft);
                  setEditing(false);
                  if (params.has("gradient")) {
                    const next = new URLSearchParams(params);
                    next.delete("gradient");
                    setParams(next, { replace: true, state: { keepScroll: true } });
                  }
                }}
              />
            </Suspense>
          )}
          {palette.length > 0 && (
            <ReadablePairs
              colors={palette}
              goal={goal}
              selected={[bg, fg]}
              choose={(bg, fg) => {
                changePair(bg, fg);
                setTarget("Background");
              }}
            />
          )}
        </section>
        <section className="min-w-0 space-y-4 rounded-2xl border border-border bg-panel p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Text contrast</h2>
            <Select
              aria-label="Contrast threshold"
              className="min-w-0 max-w-full bg-bg text-xs"
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
            >
              <option value="4.5">AA normal · 4.5∶1</option>
              <option value="7">AAA normal · 7∶1</option>
              <option value="3">AA large · 3∶1</option>
            </Select>
          </div>
          <div className="flex items-end gap-1.5">
            <ColorField name="Background" color={bg} change={(color) => changePair(color, ink)} />
            <button
              type="button"
              className="vault-icon mb-1"
              aria-label="Swap colors"
              title="Swap colors"
              onClick={() => changePair(fg, bg)}
            >
              <ArrowRightLeft size={16} />
            </button>
            <ColorField name="Text" color={fg} change={(color) => changePair(bg, color)} />
          </div>
          <div className="rounded-xl p-5" style={{ color: fg, backgroundColor: bg }}>
            <p className="text-[2.5rem] font-bold leading-tight tracking-tight">Aa 123</p>
            <p className="mt-2 text-sm">A quick check at reading size.</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <output ref={result} tabIndex={-1} className="text-2xl font-semibold tabular-nums">
              {formatContrast(ratio)}
            </output>
            {undo && (
              <button
                type="button"
                className="vault-control ml-auto"
                onClick={() => {
                  changePair(undo.bg, undo.ink);
                  result.current?.focus();
                }}
              >
                <RotateCcw size={14} /> Undo fix
              </button>
            )}
            <button
              type="button"
              className="vault-control"
              disabled={!ink}
              onClick={() => {
                changePair(bg);
                setTarget("Background");
              }}
            >
              {ink ? "Auto text" : "Auto text on"}
            </button>
          </div>
          <dl className="space-y-2 text-[.8125rem]">
            {(
              [
                ["AA normal text", 4.5],
                ["AA large text", 3],
                ["AAA normal text", 7],
              ] as const
            ).map(([label, min]) => (
              <div key={label} className="flex justify-between gap-2">
                <dt className="text-muted-fg">
                  {label} · {min}∶1
                </dt>
                <dd
                  className={
                    ratio >= min ? "font-medium text-accent-text" : "font-medium text-warning-text"
                  }
                >
                  {ratio >= min ? "Pass" : "Fail"}
                </dd>
              </div>
            ))}
          </dl>
          {fixes.length > 0 && (
            <div className="space-y-2 border-t border-border pt-3">
              <h3 className="text-sm font-semibold">Adjust to {goal}∶1</h3>
              {fixes.map((fix) => (
                <button
                  key={fix.change}
                  type="button"
                  className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-bg p-2 text-left text-xs"
                  onClick={() => {
                    changePair(fix.bg, fix.fg, true);
                    result.current?.focus();
                  }}
                >
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-md text-base font-semibold ring-1 ring-border"
                    style={{ backgroundColor: fix.bg, color: fix.fg }}
                  >
                    Aa
                  </span>
                  <span className="grid gap-1">
                    <span className="font-medium">Change {fix.change}</span>
                    <span className="font-mono text-muted-fg">
                      {fix.change === "both"
                        ? fix.fg + " on " + fix.bg
                        : fix.change === "text"
                          ? fix.fg
                          : fix.bg}
                    </span>
                  </span>
                  <span className="ml-auto font-medium tabular-nums">
                    {formatContrast(fix.ratio)}
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <SaveColors query={link.searchParams.toString()} />
            <CopyButton key={css} text={css} label="Copy CSS" showLabel />
            <button
              type="button"
              className="vault-control"
              onClick={() => downloadText(css, "palette.css", "text/css")}
            >
              <Download size={15} />
              Download CSS
            </button>
            <CopyButton key={link.href} text={link.href} label="Copy palette link" showLabel />
            <p className="w-full text-xs text-muted-fg">
              Links include the swatches and selected colors only.
            </p>
            {examples.length > 0 && (
              <Button
                type="button"
                className="w-full"
                aria-haspopup="dialog"
                onClick={() => setTesting(true)}
              >
                Try as accent <ArrowUpRight />
              </Button>
            )}
            {testing && <AccentPreview bg={bg} fg={fg} close={() => setTesting(false)} />}
          </div>
        </section>
      </div>
    </div>
  );
}
