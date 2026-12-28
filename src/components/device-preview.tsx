import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { Download, ImagePlus, RotateCcw } from "lucide-react";
import { processPhoto } from "@/lib/gallery";
import { downloadBlob } from "@/lib/download";
import {
  devicePNG,
  prepareScreen,
  screens,
  type Device,
  type Placement,
} from "@/lib/device-screen";
import { Button } from "./ui/button";
import { Select } from "./ui/input";

export function DevicePreview({
  device,
  children,
}: {
  device: Device;
  children: (src: string, custom: boolean) => ReactNode;
}) {
  const browser = device === "safari";
  const sample =
    import.meta.env.BASE_URL + "demo-samples/catalog-" + (browser ? "desktop" : "mobile") + ".webp";
  const [photo, setPhoto] = useState<HTMLImageElement>();
  const [screen, setScreen] = useState<string>();
  const [placement, setPlacement] = useState<Placement>("fit");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  const frame = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  async function save() {
    const svg = frame.current?.querySelector("svg");
    if (!svg || busy || saving) return;
    setSaving(true);
    setError("");
    try {
      const blob = await devicePNG(device, svg, screen ?? sample);
      downloadBlob(blob, device + "-mockup.png");
    } catch {
      setError("Couldn’t export this mockup. Try another image.");
    } finally {
      setSaving(false);
    }
  }
  const horizontal =
    photo &&
    photo.naturalWidth / photo.naturalHeight > screens[device].width / screens[device].height;
  const openButton = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  function show(img: HTMLImageElement, mode: Placement) {
    try {
      setScreen(prepareScreen(device, img, mode));
      setPhoto(img);
      setPlacement(mode);
      setError("");
    } catch {
      setError("Couldn’t fit this image. Try a smaller screenshot.");
    }
  }
  async function load(file: File) {
    const ticket = ++request.current;
    setBusy(true);
    setError("");
    try {
      const img = new Image();
      img.src = await processPhoto(file);
      await img.decode();
      if (ticket === request.current) show(img, "fit");
    } catch (err) {
      if (ticket === request.current) setError((err as Error).message);
    } finally {
      if (ticket === request.current) setBusy(false);
    }
  }
  // The preview owns this iframe. A click on the screen itself focuses the
  // document, not the upload button, so listen on the frame's window.
  const importImage = useEffectEvent((file: File) => void load(file));
  useEffect(() => {
    function paste(event: ClipboardEvent) {
      const file = event.clipboardData?.files[0];
      if (file) {
        event.preventDefault();
        importImage(file);
      }
    }
    function drag(event: DragEvent) {
      if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
    }
    function drop(event: DragEvent) {
      const file = event.dataTransfer?.files[0];
      if (file) {
        event.preventDefault();
        importImage(file);
      }
    }
    window.addEventListener("paste", paste);
    window.addEventListener("dragover", drag);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("paste", paste);
      window.removeEventListener("dragover", drag);
      window.removeEventListener("drop", drop);
    };
  }, []);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={frame}
        role="img"
        aria-label={
          (photo ? "Your screenshot" : "UI Vault sample") +
          " in a " +
          (browser ? "browser" : "phone") +
          " frame"
        }
        className={
          browser
            ? "w-full max-w-[min(54rem,clamp(15rem,calc(150dvh-11rem),54rem))]"
            : "w-full max-w-[clamp(7rem,calc(44dvh-3rem),18rem)]"
        }
      >
        {children(screen ?? sample, !!photo)}
      </div>
      <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5">
        <input
          ref={fileInput}
          type="file"
          aria-label="Choose a screenshot"
          className="hidden"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void load(file);
          }}
        />
        <Button
          ref={openButton}
          type="button"
          className="px-3 pointer-coarse:h-11"
          onClick={() => fileInput.current?.click()}
        >
          <ImagePlus />
          {busy ? "Reading…" : photo ? "Replace" : "Open image"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="px-3 pointer-coarse:h-11"
          disabled={saving || busy}
          onClick={() => void save()}
          aria-label="Download mockup PNG"
          title="Download a transparent PNG at double resolution"
        >
          <Download />
          {saving ? "Saving…" : "PNG"}
        </Button>
        {photo && (
          <>
            <Select
              aria-label="Screenshot fit"
              className="min-w-0 max-w-full text-xs pointer-coarse:h-11"
              value={placement}
              onChange={(e) => show(photo, e.target.value as Placement)}
            >
              <option value="fit">Fit image</option>
              <option value="start">Fill · {horizontal ? "left" : "top"}</option>
              <option value="center">Fill · center</option>
              <option value="end">Fill · {horizontal ? "right" : "bottom"}</option>
            </Select>
            <Button
              variant="outline"
              type="button"
              aria-label="Restore sample screen"
              title="Restore sample screen"
              size="icon"
              onClick={() => {
                ++request.current;
                setBusy(false);
                setError("");
                setPhoto(undefined);
                setScreen(undefined);
                openButton.current?.focus();
              }}
            >
              <RotateCcw />
            </Button>
          </>
        )}
      </div>
      {error ? (
        <p className="text-center text-xs text-warning-text" role="alert">
          {error}
        </p>
      ) : (
        <p className="text-center text-xs text-muted-fg" role="status">
          {photo ? "Image stays in this preview." : "Drop or paste a screenshot. It stays local."}
        </p>
      )}
    </div>
  );
}
