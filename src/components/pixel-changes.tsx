import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { type DiffResult, type DiffRequest } from "@/lib/pixel-diff";
import { downloadBlob } from "@/lib/download";
import type { Photo } from "@/lib/use-local-photo";
import { Button } from "./ui/button";
import { Select } from "./ui/input";

function ChangeMap({
  before,
  after,
  tolerance,
}: {
  before: Photo;
  after: Photo;
  tolerance: number;
}) {
  const [result, setResult] = useState<{ src: string; png: Blob; changed: number }>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    let worker: Worker;
    let src: string | undefined;
    const unavailable = () =>
      setMessage("Pixel comparison is unavailable in this browser. The slider still works.");
    try {
      worker = new Worker(new URL("../lib/pixel-diff.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onmessage = ({ data }: MessageEvent<DiffResult>) => {
        if ("error" in data) setMessage(data.error);
        else {
          src = URL.createObjectURL(data.png);
          setResult({ ...data, src });
        }
        worker.terminate();
      };
      worker.onerror = unavailable;
      worker.postMessage({
        before: before.file,
        after: after.file,
        tolerance,
      } satisfies DiffRequest);
    } catch {
      unavailable();
    }
    return () => {
      worker?.terminate();
      if (src) URL.revokeObjectURL(src);
    };
  }, [before, after, tolerance]);
  if (message)
    return (
      <p role="alert" className="text-center text-xs text-warning-text">
        {message}
      </p>
    );
  if (!result)
    return (
      <p role="status" className="grid min-h-36 place-content-center text-sm">
        Comparing pixels…
      </p>
    );
  const percent = (result.changed * 100) / (before.width * before.height);
  const label = percent > 0 && percent < 0.01 ? "<0.01" : percent.toFixed(2);
  return (
    <>
      <img
        src={result.src}
        alt="Changes highlighted in pink over a dimmed copy of Before"
        className="mx-auto block max-h-[max(10rem,calc(100dvh-14rem))] max-w-full rounded-lg border border-border object-contain"
      />
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span role="status" className="inline-flex items-center gap-1.5 text-center tabular-nums">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-[#ff3693]" />
          {result.changed.toLocaleString()} {result.changed === 1 ? "pixel" : "pixels"} changed (
          {label}%)
        </span>
        <Button
          variant="outline"
          type="button"
          size="sm"
          onClick={() => downloadBlob(result.png, "changes.png")}
        >
          <Download /> Save PNG
        </Button>
      </div>
    </>
  );
}

export function PixelChanges({ before, after }: { before: Photo; after: Photo }) {
  const [tolerance, setTolerance] = useState(0);
  return (
    <div className="grid min-w-0 gap-2">
      <ChangeMap
        key={before.src + after.src + tolerance}
        before={before}
        after={after}
        tolerance={tolerance}
      />
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-fg">
        <label className="inline-flex items-center gap-2">
          Tolerance
          <Select
            className="h-8 text-xs"
            value={tolerance}
            onChange={(e) => setTolerance(Number(e.target.value))}
          >
            {[0, 2, 5, 10, 20, 40].map((t) => (
              <option key={t} value={t}>
                {t === 0 ? "Exact" : t + " / 255"}
              </option>
            ))}
          </Select>
        </label>
        <span>Ignore smaller or equal changes per channel.</span>
      </div>
    </div>
  );
}
