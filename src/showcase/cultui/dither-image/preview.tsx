import { useState } from "react";
import {
  DitherImageContent,
  DitherImageFrame,
  DitherImageOverlay,
  DitherImageReveal,
  type DitherSize,
  type DitherRevealDirection,
} from "./dither-image";
import { PhotoButton } from "@/components/local-photo";
import { useLocalPhoto } from "@/lib/use-local-photo";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { CopyAction } from "@/components/copy-action";

const sizes = { xs: 8, sm: 12, md: 16, lg: 20, xl: 28, "2xl": 40 };
const fades = {
  none: "Full image",
  r: "To right",
  l: "To left",
  t: "To bottom",
  b: "To top",
  "tl-br": "↘ Diagonal",
  "tr-bl": "↙ Diagonal",
  "br-tl": "↖ Diagonal",
  "bl-tr": "↗ Diagonal",
  radial: "Radial",
};

export default function Preview() {
  const picker = useLocalPhoto();
  const [size, setSize] = useState<DitherSize>("md");
  const [fade, setFade] = useState<DitherRevealDirection | "none">("r");
  const [contrast, setContrast] = useState(12);
  const [color, setColor] = useState(false);
  const src = picker.photo?.src ?? import.meta.env.BASE_URL + "demo-samples/ridgeline.svg";
  const aspect = picker.photo ? picker.photo.width / picker.photo.height : 1000 / 650;
  const snippet = [
    '<DitherImageReveal className="w-full overflow-hidden rounded-xl">',
    '  <DitherImageFrame size="' +
      size +
      '" contrast={' +
      contrast +
      "} grayscale={" +
      (color ? 0 : 1) +
      "} rounded={false} aspectRatio={" +
      Number(aspect.toFixed(5)) +
      "}>",
    '    <DitherImageContent alt="Landscape" src="/image.webp" fill />',
    "  </DitherImageFrame>",
    ...(fade !== "none"
      ? [
          '  <DitherImageOverlay alt="" src="/image.webp" direction="' +
            fade +
            '" from={20} to={80} fill />',
        ]
      : []),
    "</DitherImageReveal>",
  ].join("\n");
  return (
    <div className="@container w-full max-w-3xl">
      <div className="grid items-center gap-4 rounded-2xl border border-border bg-panel p-3 text-fg @min-[34rem]:grid-cols-[minmax(0,1fr)_13rem] @min-[34rem]:p-4">
        <DitherImageReveal
          className="mx-auto w-full overflow-hidden rounded-xl"
          style={{ maxWidth: "calc(" + aspect + " * max(15rem, 65dvh))" }}
        >
          <DitherImageFrame
            size={size}
            contrast={contrast}
            grayscale={color ? 0 : 1}
            rounded={false}
            aspectRatio={aspect}
          >
            <DitherImageContent
              alt={picker.photo ? "Your image" : "Mountain lake at dusk"}
              src={src}
              fill
            />
          </DitherImageFrame>
          {fade !== "none" && (
            <DitherImageOverlay alt="" src={src} direction={fade} from={20} to={80} fill />
          )}
        </DitherImageReveal>
        <div className="grid min-w-0 gap-2.5 text-xs">
          <label className="flex flex-wrap items-center justify-between gap-1">
            Cell size
            <Select
              className="max-w-full text-xs"
              value={size}
              onChange={(e) => setSize(e.target.value as DitherSize)}
            >
              {Object.entries(sizes).map(([s, n]) => (
                <option key={s} value={s}>
                  {n} px
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-wrap items-center justify-between gap-1">
            Dither
            <Select
              className="min-w-0 max-w-full text-xs"
              value={fade}
              onChange={(e) => setFade(e.target.value as keyof typeof fades)}
            >
              {Object.entries(fades).map(([s, n]) => (
                <option key={s} value={s}>
                  {n}
                </option>
              ))}
            </Select>
          </label>
          <label className="grid min-w-0 gap-1">
            Contrast · {contrast}
            <input
              aria-label="Dither contrast"
              className="w-full min-w-0 accent-accent-solid"
              type="range"
              min={1}
              max={120}
              value={contrast}
              onChange={(e) => setContrast(e.currentTarget.valueAsNumber)}
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-accent-solid"
              checked={color}
              onChange={(e) => setColor(e.target.checked)}
            />
            Keep color
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <PhotoButton label="Open image" picker={picker} />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                picker.clear();
                setSize("md");
                setFade("r");
                setContrast(12);
                setColor(false);
              }}
            >
              Reset
            </Button>
          </div>
          {picker.error && (
            <p role="alert" className="text-warning-text">
              {picker.error}
            </p>
          )}
          <CopyAction
            key={snippet}
            label="Copy JSX"
            showLabel
            text={snippet}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-bg px-3 text-xs font-medium"
          />
          <span className="text-muted-fg">
            Replace /image.webp and the alt text in the snippet. Your image stays local.
          </span>
          <details className="min-w-0 text-muted-fg">
            <summary className="cursor-pointer py-1 font-medium text-fg">Tailwind 4 setup</summary>
            <p className="leading-relaxed">
              Install <code>dither-plugin</code> and add this line after your Tailwind import.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1">
              <code className="min-w-0 break-all">@import "dither-plugin";</code>
              <CopyAction
                label="Copy CSS import"
                className="grid size-8 cursor-pointer place-items-center rounded-lg border border-border text-fg"
                text={'@import "dither-plugin";'}
              />
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
