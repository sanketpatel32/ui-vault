import { useState } from "react";
import { Download } from "lucide-react";
import type { Gradient } from "@/lib/gradient";
import { gradientPNG, gradientSVG, validImageSize } from "@/lib/gradient-image";
import { downloadBlob, downloadText } from "@/lib/download";
import { CopyButton } from "./copy-button";
import { Input, Select } from "./ui/input";

const sizes = ["1920×1080", "1200×630", "1080×1080", "1080×1920", "3840×2160"];
export function GradientDownload({ settings }: { settings: Gradient }) {
  const [width, setWidth] = useState("1920");
  const [height, setHeight] = useState("1080");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const w = Number(width),
    h = Number(height);
  const valid = validImageSize(w, h);
  const size = width + "×" + height;
  const svg = valid ? gradientSVG(settings, w, h) : "";
  const name = "gradient-" + w + "x" + h;
  async function save() {
    setBusy(true);
    setFailed(false);
    try {
      downloadBlob(await gradientPNG(settings, w, h), name + ".png");
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="rounded-xl border border-border px-3">
      <summary className="cursor-pointer py-3 font-medium">Export image · SVG or PNG</summary>
      <div className="grid min-w-0 gap-4 pb-4 @min-[41rem]:grid-cols-[11rem_minmax(0,1fr)]">
        <div className="preview-dots grid h-32 place-items-center rounded-lg bg-bg p-2">
          {valid ? (
            <img
              className="h-28 w-full min-w-0 object-contain"
              alt={"Gradient background at " + w + " by " + h}
              src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)}
            />
          ) : (
            <span className="text-xs text-muted-fg">Invalid size</span>
          )}
        </div>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid min-w-0 flex-1 basis-full gap-1 text-xs text-muted-fg @min-[41rem]:basis-36">
              Preset
              <Select
                className="min-w-0 bg-bg"
                value={sizes.includes(size) ? size : ""}
                onChange={(e) => {
                  const [x, y] = e.target.value.split("×");
                  setWidth(x);
                  setHeight(y);
                  setFailed(false);
                }}
              >
                <option value="" disabled>
                  Custom size
                </option>
                {sizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </label>
            {(
              [
                ["Width", width, setWidth],
                ["Height", height, setHeight],
              ] as const
            ).map(([label, value, set]) => (
              <label
                key={label}
                className="grid min-w-0 flex-1 basis-20 gap-1 text-xs text-muted-fg"
              >
                {label} (px)
                <Input
                  type="number"
                  className="min-w-0 bg-bg"
                  min={1}
                  max={4096}
                  required
                  value={value}
                  inputMode="numeric"
                  aria-invalid={!valid}
                  onChange={(e) => {
                    set(e.target.value);
                    setFailed(false);
                  }}
                />
              </label>
            ))}
          </div>
          {valid ? (
            <p className="text-xs text-muted-fg">
              Background only. The sample text stays out of the image.
            </p>
          ) : (
            <p role="alert" className="text-xs text-warning-text">
              Use whole pixels from 1 to 4096, up to 8,388,608 pixels total.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              className="vault-control disabled:opacity-50"
              type="button"
              disabled={!valid || busy}
              onClick={() => void save()}
            >
              <Download size={15} />
              {busy ? "Preparing PNG…" : "Save PNG"}
            </button>
            <button
              className="vault-control disabled:opacity-50"
              type="button"
              disabled={!valid}
              onClick={() => downloadText(svg, name + ".svg", "image/svg+xml")}
            >
              <Download size={15} />
              Save SVG
            </button>
            {valid && <CopyButton key={svg} label="Copy SVG" text={svg} showLabel />}
          </div>
          {failed && (
            <p role="alert" className="text-xs text-warning-text">
              Couldn’t generate the PNG. Try a smaller size or save as SVG.
            </p>
          )}
        </div>
      </div>
    </details>
  );
}
