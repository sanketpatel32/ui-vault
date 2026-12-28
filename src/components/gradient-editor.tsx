import { useRef, useState } from "react";
import { Download, Plus, RotateCcw, X } from "lucide-react";
import {
  gradientCSS,
  gradientImage,
  gradientKey,
  fitGradient,
  lowestSample,
  type Gradient,
} from "@/lib/gradient";
import { formatContrast } from "@/lib/accent";
import { downloadText } from "@/lib/download";
import { ReorderList } from "@/showcase/dndkit/reorder-list";
import { SaveColors } from "./save-colors";
import { GradientDownload } from "./gradient-download";
import { ColorField } from "./color-field";
import { CopyButton } from "./copy-button";
import { Modal } from "./modal";
import { Select } from "./ui/input";

export default function GradientEditor({
  initial,
  starter,
  paletteLink,
  close,
}: {
  initial: Gradient;
  starter: Gradient;
  paletteLink: string;
  close: (draft: Gradient) => void;
}) {
  const [settings, setSettings] = useState(initial);
  const [previous, setPrevious] = useState<Gradient>();
  const [ids, setIds] = useState(() => initial.colors.map((_, i) => String(i)));
  const sequence = useRef(initial.colors.length);
  const { angle, shape, colors, target, text } = settings;
  const rows = colors.map((color, index) => ({
    id: ids[index],
    label: "Stop " + (index + 1) + " " + color,
    color,
  }));
  const weakest = lowestSample(settings);
  const css = gradientCSS(settings);
  const link = new URL(paletteLink);
  link.searchParams.set("gradient", gradientKey(settings));
  function change(patch: Partial<Gradient>) {
    setPrevious(undefined);
    setSettings({ ...settings, ...patch });
  }
  function arrange(next: typeof rows) {
    setIds(next.map((row) => row.id));
    change({ colors: next.map((row) => row.color) });
  }
  return (
    <Modal
      title="Gradient editor"
      className="@container w-[min(96vw,52rem)] scroll-pt-32 max-sm:p-3"
      onClose={() => close(settings)}
    >
      <div className="grid min-w-0 grid-cols-1 items-start gap-5 @min-[41rem]:grid-cols-2">
        <div className="contents @min-[41rem]:block @min-[41rem]:min-w-0 @min-[41rem]:space-y-3.5">
          <section
            aria-label="Gradient preview"
            className="flex min-h-24 flex-col justify-end gap-1 rounded-xl p-3 ring-1 ring-inset ring-border @min-[41rem]:min-h-44 @min-[41rem]:p-5 @max-[41rem]:sticky @max-[41rem]:top-0 @max-[41rem]:z-20 @max-[41rem]:shadow-[0_0_0_12px_var(--panel)]"
            style={{ backgroundImage: gradientImage(settings), color: text }}
          >
            <p className="text-3xl font-semibold tracking-tight">Aa 123</p>
            <p className="text-sm">Text on your gradient</p>
          </section>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={shape}
              aria-label="Gradient type"
              className="min-w-24 flex-1 bg-bg @max-[18rem]:basis-full"
              onChange={(e) => change({ shape: e.target.value === "radial" ? "radial" : "linear" })}
            >
              <option value="linear">Linear</option>
              <option value="radial">Radial</option>
            </Select>
            <button
              type="button"
              className="vault-control"
              onClick={() => change({ colors: colors.slice().reverse() })}
            >
              Reverse
            </button>
            <button
              type="button"
              className="vault-control"
              onClick={() => {
                setIds(starter.colors.map(() => String(sequence.current++)));
                change(starter);
              }}
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
          {shape === "linear" && (
            <label className="flex min-h-10 items-center gap-3 text-sm">
              Angle
              <input
                className="h-10 min-w-0 flex-1 cursor-pointer accent-accent-solid"
                type="range"
                min={0}
                max={360}
                value={angle}
                aria-valuetext={angle + " degrees"}
                onChange={(e) => change({ angle: e.target.valueAsNumber })}
              />
              <span className="w-10 text-right tabular-nums">{angle}°</span>
            </label>
          )}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium">Text</span>
            <ColorField
              compact
              name="Gradient text"
              color={text}
              change={(value) => change({ text: value })}
            />
            <Select
              aria-label="Contrast target"
              className="w-24 bg-bg"
              value={target}
              onChange={(e) => change({ target: Number(e.target.value) })}
            >
              {[3, 4.5, 7].map((value) => (
                <option key={value} value={value}>
                  {value}∶1
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2 rounded-xl border border-border p-3">
            <p role="status" className="flex flex-wrap items-center justify-between gap-1 text-sm">
              <span>Lowest sample at {weakest.position}%</span>
              <strong
                className={weakest.ratio >= target ? "text-accent-text" : "text-warning-text"}
              >
                {formatContrast(weakest.ratio)}
              </strong>
            </p>
            <p className="text-xs leading-relaxed text-muted-fg">
              {weakest.samples} points checked{" "}
              {shape === "radial" ? "from the center to the edge" : "along the gradient"}.{" "}
              {weakest.ratio >= target
                ? "All samples meet your target."
                : "Adjust the stops and text color to reach your target."}
            </p>
            {weakest.ratio < target && (
              <button
                type="button"
                className="vault-control"
                onClick={() => {
                  setPrevious(settings);
                  setSettings(fitGradient(settings));
                }}
              >
                Improve contrast
              </button>
            )}
            {previous && (
              <button type="button" className="vault-control" onClick={() => change(previous)}>
                Undo adjustment
              </button>
            )}
          </div>
        </div>
        <div className="grid min-w-0 gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Color stops ({colors.length})</h3>
            <button
              className="vault-control disabled:opacity-50"
              type="button"
              disabled={colors.length >= 6}
              onClick={() => {
                const id = String(sequence.current++);
                setIds([...ids, id]);
                change({
                  colors: [...colors, starter.colors.find((c) => !colors.includes(c)) ?? colors[0]],
                });
              }}
            >
              <Plus size={15} />
              Add stop
            </button>
          </div>
          <ReorderList items={rows} onOrder={arrange}>
            {(row, i) => (
              <div className="flex min-w-0 items-center">
                <ColorField
                  name={"Stop " + (i + 1)}
                  compact
                  color={row.color}
                  change={(value) =>
                    change({ colors: colors.map((c, j) => (j === i ? value : c)) })
                  }
                />
                <button
                  className="vault-icon shrink-0 disabled:opacity-25 pointer-coarse:size-11"
                  type="button"
                  aria-label={"Remove stop " + (i + 1)}
                  disabled={colors.length <= 2}
                  onClick={() => arrange(rows.filter((r) => r.id !== row.id))}
                >
                  <X size={15} />
                </button>
              </div>
            )}
          </ReorderList>
        </div>
        <div className="min-w-0 space-y-3 border-t border-border pt-4 @min-[41rem]:col-span-2">
          <GradientDownload settings={settings} />
          <div className="flex flex-wrap items-center gap-2">
            <SaveColors query={link.searchParams.toString()} />
            <CopyButton key={css} label="Copy gradient CSS" text={css} showLabel />
            <button
              type="button"
              className="vault-control"
              onClick={() => downloadText(css, "gradient.css", "text/css")}
            >
              <Download size={15} />
              Download CSS
            </button>
            <CopyButton key={link.href} text={link.href} label="Copy gradient link" showLabel />
            <button
              type="button"
              onClick={(e) => e.currentTarget.closest("dialog")?.close()}
              className="vault-control @min-[41rem]:hidden"
            >
              Done
            </button>
          </div>
          <p className="text-xs text-muted-fg">
            The link includes your palette and gradient settings. Your image stays on this device.
          </p>
        </div>
      </div>
    </Modal>
  );
}
