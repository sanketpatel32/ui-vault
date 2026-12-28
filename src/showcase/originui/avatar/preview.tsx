import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { PhotoButton } from "@/components/local-photo";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { useLocalPhoto } from "@/lib/use-local-photo";
import { CopyAction } from "@/components/copy-action";
import { avatarInitials, avatarCode, avatarShapes } from "@/lib/avatar";

const image = import.meta.env.BASE_URL + "demo-samples/ridgeline.svg";

export default function Preview() {
  const [name, setName] = useState("River Stone");
  const [shape, setShape] = useState(0);
  const [hiddenImage, setHiddenImage] = useState<string>();
  const picker = useLocalPhoto();
  const text = avatarInitials(name);
  const src = picker.photo?.src ?? image;
  return (
    <div className="grid w-full max-w-md min-w-0 grid-cols-1 gap-4 rounded-2xl border border-border bg-panel p-4">
      <div className="flex flex-wrap items-end justify-center gap-5 py-2">
        {[32, 48, 80].map((size) => (
          <figure key={size} className="grid justify-items-center gap-2">
            <Avatar className={avatarShapes[shape].value} style={{ width: size, height: size }}>
              {hiddenImage !== src && (
                <AvatarImage className="object-cover" src={src} alt={name.trim() || "User"} />
              )}
              <AvatarFallback
                style={{ fontSize: size * 0.34 }}
                className="bg-indigo-200 font-semibold text-indigo-950"
              >
                {text}
              </AvatarFallback>
            </Avatar>
            <figcaption className="text-xs text-muted-fg">{size} px</figcaption>
          </figure>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-2 text-xs">
        <label className="grid min-w-32 flex-1 gap-1.5">
          Display name
          <Input maxLength={80} dir="auto" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          Shape
          <Select value={shape} onChange={(e) => setShape(Number(e.target.value))}>
            {avatarShapes.map(({ label }, i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <PhotoButton picker={picker} label="Open image" />
        {picker.photo && (
          <Button
            variant="outline"
            onClick={() => {
              setHiddenImage(undefined);
              picker.clear();
            }}
          >
            Use sample
          </Button>
        )}
        <label className="flex min-h-9 items-center gap-2 text-xs">
          <input
            className="size-4 accent-accent-solid"
            type="checkbox"
            checked={hiddenImage === src}
            onChange={(e) => setHiddenImage(e.target.checked ? src : undefined)}
          />
          Show initials
        </label>
      </div>
      {picker.error && (
        <p role="alert" className="text-xs text-warning-text">
          {picker.error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-32 flex-1 text-xs text-muted-fg">
          Replace /avatar.png in the 48 px example with your image path.
        </p>
        <CopyAction label="Copy JSX" showLabel text={avatarCode(name, shape)} />
      </div>
    </div>
  );
}
