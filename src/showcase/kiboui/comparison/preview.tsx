import { useState } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { PhotoButton } from "@/components/local-photo";
import { PixelChanges } from "@/components/pixel-changes";
import { useImageTransfer, comparisonSlot } from "@/lib/image-transfer";
import { diffIssue } from "@/lib/pixel-diff";
import { useLocalPhoto } from "@/lib/use-local-photo";
import { Button } from "@/components/ui/button";
import { Comparison, ComparisonHandle, ComparisonItem } from "./index";

const sample = {
  src: import.meta.env.BASE_URL + "demo-samples/ridgeline.svg",
  width: 1000,
  height: 650,
};

export default function Preview() {
  const before = useLocalPhoto(false);
  const after = useLocalPhoto(false);
  useImageTransfer((files, target) => {
    if (files.length > 1) {
      void before.choose(files[0]);
      void after.choose(files[1]);
    } else {
      const slot = comparisonSlot(target, !!before.photo || before.busy);
      void (slot === "before" ? before : after).choose(files[0]);
    }
  });
  const [reversed, reverse] = useState(false);
  const [position, setPosition] = useState(50);
  const [fill, setFill] = useState(false);
  const [differences, setDifferences] = useState(false);
  const issue = before.photo && after.photo ? diffIssue(before.photo, after.photo) : "";
  const comparing = differences && !issue && !!before.photo && !!after.photo;
  const error = before.error || after.error || issue;
  const first = before.photo ?? after.photo ?? sample;
  const pair = [
    { label: "Before", image: first, muted: !before.photo },
    { label: "After", image: after.photo ?? sample, muted: false },
  ];
  if (reversed) pair.reverse();
  function reset() {
    reverse(false);
    setPosition(50);
    setFill(false);
    setDifferences(false);
    before.clear();
    after.clear();
  }
  return (
    <div className="grid w-full min-w-0 max-w-2xl grid-cols-1 gap-3">
      {comparing && before.photo && after.photo ? (
        <PixelChanges before={before.photo} after={after.photo} />
      ) : (
        <div
          className="relative mx-auto w-full overflow-hidden rounded-xl border border-border bg-panel focus-within:ring-2 focus-within:ring-ring"
          style={{
            aspectRatio: first.width + "/" + first.height,
            maxWidth: fill
              ? undefined
              : "max(15rem, calc((100dvh - 10rem) * " + first.width / first.height + "))",
            maxHeight: "max(11rem, calc(100dvh - 10rem))",
            minHeight: "9rem",
          }}
        >
          <Comparison
            className="pointer-events-none size-full"
            role="presentation"
            tabIndex={undefined}
            aria-label={undefined}
            aria-valuemin={undefined}
            aria-valuemax={undefined}
            aria-valuenow={undefined}
          >
            {pair.map(({ label, image, muted }, index) => (
              <ComparisonItem
                key={label}
                position={index === 0 ? "right" : "left"}
                style={{
                  clipPath:
                    index === 0
                      ? "inset(0 " + (100 - position) + "% 0 0)"
                      : "inset(0 0 0 " + position + "%)",
                }}
              >
                <img
                  className={"size-full " + (fill ? "object-cover" : "object-contain")}
                  alt=""
                  src={image.src}
                  style={{ filter: muted ? "grayscale(1)" : undefined }}
                />
              </ComparisonItem>
            ))}
            <ComparisonHandle style={{ left: position + "%" }} />
          </Comparison>
          {pair.map(({ label, muted }, i) => (
            <span
              key={label}
              className={
                "absolute bottom-2 rounded-full bg-black/75 px-2 py-1 text-xs text-white " +
                (i === 0 ? "left-2" : "right-2")
              }
            >
              {label}
              {muted ? " · grayscale" : ""}
            </span>
          ))}
          {/* One native range controls both clips and the grip, including touch and arrow keys. */}
          <input
            aria-label="Comparison divider"
            aria-valuetext={
              position + "% " + pair[0].label + ", " + (100 - position) + "% " + pair[1].label
            }
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(e) => setPosition(e.currentTarget.valueAsNumber)}
            className="absolute inset-0 z-10 m-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <PhotoButton label="Before" picker={before} />
        <PhotoButton label="After" picker={after} />
        {before.photo && after.photo && !issue && (
          <Button
            type="button"
            variant="outline"
            aria-pressed={comparing}
            onClick={() => setDifferences(!comparing)}
          >
            {comparing ? "Show slider" : "Show changes"}
          </Button>
        )}
        <div className="flex items-center gap-1.5 pointer-coarse:[&_button]:min-h-11 pointer-coarse:[&_button]:min-w-11">
          {!comparing && (
            <>
              <Button
                variant="outline"
                type="button"
                size="icon"
                title="Swap images"
                aria-label="Swap images"
                onClick={() => reverse(!reversed)}
              >
                <ArrowLeftRight />
              </Button>
              <Button
                variant="outline"
                type="button"
                className="px-3"
                title={fill ? "Fit entire images" : "Fill the comparison area"}
                onClick={() => setFill(!fill)}
              >
                {fill ? "Fit" : "Fill"}
              </Button>
            </>
          )}
          <Button
            variant="outline"
            type="button"
            size="icon"
            title="Reset comparison"
            aria-label="Reset comparison"
            onClick={reset}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-center text-xs text-warning-text">
          {error}
        </p>
      ) : comparing ? null : (
        <p className="text-center text-xs leading-relaxed text-muted-fg">
          Drag or use the arrow keys.{" "}
          {before.photo && after.photo
            ? "Drop a replacement on Before or After."
            : before.photo
              ? "Paste or drop the second image for After."
              : after.photo
                ? "Paste or drop the original for Before."
                : "Drop two files or paste images one at a time."}
        </p>
      )}
    </div>
  );
}
