import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PhotoButton } from "@/components/local-photo";
import { useLocalPhoto } from "@/lib/use-local-photo";
import { cropSizes } from "@/lib/crop";
import { Editor } from "./editor";

const sample = import.meta.env.BASE_URL + "demo-samples/ridgeline.svg";

export default function Preview() {
  const picker = useLocalPhoto();
  const [index, setIndex] = useState(0);
  const [revision, reset] = useState(0);
  const src = picker.photo?.src ?? sample;
  return (
    <section className="grid w-full min-w-0 max-w-xl grid-cols-1 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <PhotoButton label="Open image" picker={picker} />
          {picker.photo && (
            <Button variant="outline" onClick={picker.clear}>
              Use sample
            </Button>
          )}
        </div>
        <select
          aria-label="Output size"
          className="h-9 max-w-full rounded-lg border border-border bg-panel px-2 text-xs text-fg pointer-coarse:h-11"
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {cropSizes.map(({ name, width, height }, i) => (
            <option key={name} value={i}>
              {name} · {width} × {height}
            </option>
          ))}
        </select>
      </div>
      {picker.error && (
        <p role="alert" className="text-xs text-warning-text">
          {picker.error}
        </p>
      )}
      <Editor
        key={src + ":" + index + ":" + revision}
        src={src}
        index={index}
        recenter={() => reset(revision + 1)}
      />
    </section>
  );
}
