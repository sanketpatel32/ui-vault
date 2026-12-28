import { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { cropPNG, cropSizes, type CropArea } from "@/lib/crop";
import {
  Cropper,
  CropperImage,
  CropperCropArea,
  CropperDescription,
} from "@/showcase/_shared/originui/cropper";

export function Editor({
  src,
  index,
  recenter,
}: {
  src: string;
  index: number;
  recenter: () => void;
}) {
  const [area, setArea] = useState<CropArea | null>(null);
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const size = cropSizes[index];
  const { width, height, name } = size;
  const enlarged = area && (area.width < width || area.height < height);
  async function save() {
    if (!area || busy) return;
    setBusy(true);
    setError("");
    try {
      const image = new Image();
      image.src = src;
      await image.decode();
      const png = await cropPNG(image, area, size);
      downloadBlob(png, "ui-vault-" + width + "x" + height + ".png");
    } catch {
      setError("Could not save the crop. Try a smaller PNG, JPEG or WebP.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Cropper
        className="h-[clamp(12rem,calc(100dvh-13rem),23rem)] max-[560px]:h-[clamp(10rem,calc(100dvh-19rem),21rem)] rounded-xl bg-slate-950 focus-visible:ring-2 focus-visible:ring-ring"
        image={src}
        aspectRatio={width / height}
        cropPadding={16}
        zoom={zoom}
        onZoomChange={setZoom}
        onCropChange={setArea}
      >
        <CropperDescription />
        <CropperImage
          onError={() => setError("The image could not be loaded. Choose another file.")}
        />
        <CropperCropArea className={name === "Avatar" ? "rounded-full" : ""} />
      </Cropper>
      <div className="flex items-center gap-3 text-xs">
        <label className="flex min-w-0 flex-1 items-center gap-2">
          Zoom{" "}
          <input
            type="range"
            aria-label="Zoom"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-8 min-w-0 flex-1 accent-accent-solid"
          />
          <span className="w-9 text-end tabular-nums">{Math.round(zoom * 100)}%</span>
        </label>
        <Button variant="outline" onClick={recenter}>
          <RotateCcw />
          Reset
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1 text-xs text-muted-fg">
          <p>Drag or use arrow keys. Images stay local.</p>
          {area && (
            <p className="tabular-nums">
              {area.width} × {area.height} px{enlarged ? " · Enlarged on export" : ""}
              {name === "Avatar" ? " · Transparent corners" : ""}
            </p>
          )}
        </div>
        <Button disabled={!area || busy} onClick={save}>
          <Download />
          {busy ? "Saving…" : "Download PNG"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-warning-text">
          {error}
        </p>
      )}
    </>
  );
}
