import { useState } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { chartDefaults, chartColors } from "@/lib/chart-studio";
import { accentPair, parseHex } from "@/lib/accent";
import { readGradient } from "@/lib/gradient";
import { readPalette } from "@/lib/palette";
import { savedPalettes, useStore } from "@/lib/store";
import { ColorField } from "./color-field";
import { Select } from "./ui/input";

export function ChartColors({
  labels,
  chosen,
  change,
}: {
  labels: string[];
  chosen: string[];
  change: (values: string[]) => void;
}) {
  const saved = useStore(savedPalettes);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const current = Math.min(selected, labels.length - 1);
  const colors = chartColors(chosen).slice(0, labels.length);
  const name = (i: number) => i + 1 + ". " + labels[i];
  function setColor(value: string) {
    const next = colors.slice(0, Math.max(chosen.length, current + 1));
    next[current] = value;
    change([...next, ...chosen.slice(next.length)]);
  }

  return (
    <>
      <button
        type="button"
        className="vault-control"
        aria-expanded={open}
        aria-controls="plot-colors"
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true" className="flex -space-x-1.5">
          {colors.slice(0, 4).map((color, i) => (
            <span
              key={i}
              className="size-4 rounded-full ring-2 ring-panel"
              style={{ backgroundColor: color }}
            />
          ))}
        </span>
        Colors <ChevronDown size={14} className={open ? "rotate-180" : ""} />
      </button>
      <div
        id="plot-colors"
        hidden={!open}
        className="min-w-0 w-full space-y-3 rounded-xl border border-border bg-panel p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Choose a series or slice" className="flex flex-wrap gap-1">
            {colors.map((color, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={i === current}
                title={name(i)}
                aria-label={"Edit " + name(i)}
                onClick={() => setSelected(i)}
                className="grid size-9 place-items-center rounded-lg border border-transparent text-sm font-medium cursor-pointer aria-pressed:border-fg pointer-coarse:size-11"
              >
                <span
                  className="grid size-7 place-items-center rounded-md ring-1 ring-inset ring-border"
                  style={{ backgroundColor: color, color: accentPair(parseHex(color)!)!.ink }}
                >
                  {i + 1}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="vault-control"
            onClick={() => change([chartDefaults[0]])}
          >
            <RotateCcw size={14} />
            Reset colors
          </button>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className="min-w-0 flex-auto basis-24 truncate text-sm font-medium"
            title={name(current)}
          >
            {name(current)}
          </span>
          <div className="w-36 max-w-full">
            <ColorField
              key={current}
              name="Plot"
              color={parseHex(colors[current])!}
              change={setColor}
              compact
            />
          </div>
          <div role="group" aria-label="Chart color" className="flex items-center gap-1">
            {["#38bdf8", "#14b8a6", "#8b5cf6", "#f43f5e", "#ea580c"].map((color) => (
              <button
                key={color}
                type="button"
                aria-label={"Chart color " + color}
                title={color}
                aria-pressed={color === colors[current]}
                onClick={() => setColor(color)}
                className="grid size-8 cursor-pointer place-items-center rounded-full aria-pressed:ring-1 aria-pressed:ring-fg pointer-coarse:size-10"
              >
                <span className="size-6 rounded-full" style={{ backgroundColor: color }} />
              </button>
            ))}
          </div>
        </div>
        {saved.length > 0 && (
          <Select
            aria-label="Apply saved colors"
            className="w-full min-w-0"
            value=""
            onChange={(e) => {
              const params = new URLSearchParams(e.target.value);
              const palette = readPalette(params.get("palette"));
              if (!palette) return;
              const gradient = readGradient(params.get("gradient"));
              change([...new Set(gradient?.colors ?? [...palette.colors, palette.bg, palette.fg])]);
              setSelected(0);
            }}
          >
            <option value="" disabled>
              Apply saved colors in order…
            </option>
            {saved.map((item) => (
              <option key={item.query} value={item.query}>
                {item.name}
              </option>
            ))}
          </Select>
        )}
        {labels.length > 2 && (
          <p className="text-xs text-muted-fg">
            Slice colors follow the displayed order. Extra slices use preset colors.
          </p>
        )}
        {new Set(colors).size < colors.length && (
          <p role="status" className="text-xs text-warning-text">
            Two or more marks share a color. Choose different colors to tell them apart.
          </p>
        )}
      </div>
    </>
  );
}
