import { useState } from "react";
import {
  InlineLoader,
  ImageLoader,
  TextLoader,
  type InlineLoaderVariant,
  type ImageLoaderVariant,
  type TextLoaderVariant,
} from "generative-loaders";
import "generative-loaders/styles.css";
import { RotateCcw } from "lucide-react";
import { usePrefersReducedMotion } from "@/showcase/reduced-motion";
import { CopyAction } from "./copy-action";
import { Input, Select } from "./ui/input";

type Loader =
  | { kind: "inline"; variant: InlineLoaderVariant }
  | { kind: "image"; variant: ImageLoaderVariant }
  | { kind: "text"; variant: TextLoaderVariant };

function snippet(props: Loader, speed: number, text: string) {
  const name =
    props.kind === "inline" ? "InlineLoader" : props.kind === "text" ? "TextLoader" : "ImageLoader";
  const attributes =
    props.kind === "text"
      ? "text={" + JSON.stringify(text) + "}"
      : props.kind === "image"
        ? "size={144} radius={16}"
        : 'size={36} label="Loading"';
  return [
    "import { " + name + ' } from "generative-loaders";',
    'import "generative-loaders/styles.css";',
    "",
    "export function LoadingState() {",
    "  return <" +
      name +
      ' variant="' +
      props.variant +
      '" speed={' +
      speed +
      '} color="currentColor" ' +
      attributes +
      " />;",
    "}",
  ].join("\n");
}

export function LoaderEditor(props: Loader) {
  const reduced = usePrefersReducedMotion();
  const [speed, setSpeed] = useState(1);
  const [text, setText] = useState("Here’s what I found in your project.");
  const [pass, replay] = useState(0);
  const code = snippet(props, speed, text);
  return (
    <div className="w-full max-w-[23rem] space-y-4 text-sm">
      <div
        key={pass + (reduced ? "-paused" : "-playing")}
        className={"grid min-w-0 place-items-center " + (props.kind === "text" ? "h-28" : "h-40")}
      >
        {props.kind === "text" ? (
          <div className="max-h-28 min-w-0 w-full overflow-auto text-xl font-medium leading-snug tracking-tight [overflow-wrap:anywhere]">
            <TextLoader
              text={text}
              variant={props.variant}
              speed={speed}
              paused={reduced}
              color="currentColor"
            />
          </div>
        ) : props.kind === "inline" ? (
          <InlineLoader
            size={36}
            label="Loading"
            color="currentColor"
            variant={props.variant}
            speed={speed}
            paused={reduced}
          />
        ) : (
          <ImageLoader
            variant={props.variant}
            size={144}
            radius={16}
            speed={speed}
            paused={reduced}
            color="currentColor"
          />
        )}
      </div>
      {props.kind === "text" && (
        <Input
          aria-label="Sample text"
          maxLength={100}
          value={text}
          placeholder="Type sample text…"
          onChange={(e) => setText(e.target.value)}
        />
      )}
      <div className="flex flex-wrap justify-between items-center gap-2">
        <Select
          aria-label="Animation speed"
          value={speed}
          onChange={(e) => {
            setSpeed(Number(e.target.value));
            replay((v) => v + 1);
          }}
          className="w-fit text-sm"
        >
          {[0.25, 0.5, 1, 1.5, 2].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </Select>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="vault-icon"
            aria-label="Restart animation"
            title="Restart animation"
            onClick={() => replay((v) => v + 1)}
          >
            <RotateCcw size={16} />
          </button>
          <CopyAction key={code} text={code} label="Copy JSX" showLabel />
        </div>
      </div>
    </div>
  );
}
