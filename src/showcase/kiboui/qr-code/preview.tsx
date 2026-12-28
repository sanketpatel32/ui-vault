import { useState } from "react";
import { Download } from "lucide-react";
import { QRCode } from "./index";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { CopyAction } from "@/components/copy-action";
import { downloadText } from "@/lib/download";
import { phoneTargets } from "@/lib/phone-link";
import { levels, qrIssue, qrExample, qrPNG, qrSVG, type Level } from "@/lib/qr-export";

const target = phoneTargets("", new URL(import.meta.env.BASE_URL, location.origin));
const sample = target.published ?? target.original;

export default function Preview() {
  const [text, setText] = useState(sample);
  const [level, setLevel] = useState<Level>("M");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const issue = qrIssue(text, level);
  async function save(type: "svg" | "png") {
    setBusy(true);
    setFailure("");
    try {
      if (type === "svg") downloadText(await qrSVG(text, level), "qr-code.svg", "image/svg+xml");
      else {
        const link = document.createElement("a");
        link.href = await qrPNG(text, level);
        link.download = "qr-code.png";
        link.click();
      }
    } catch {
      setFailure("Couldn’t download the code. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="@container w-full max-w-[39rem]">
      <div className="grid items-center gap-4 rounded-2xl border border-border bg-panel p-3 text-fg @min-[32rem]:grid-cols-[2fr_3fr] @min-[32rem]:gap-5 @min-[32rem]:p-5">
        <div className="mx-auto aspect-square w-full max-w-52 overflow-hidden rounded-xl bg-white">
          {issue ? (
            <p className="grid size-full place-items-center p-4 text-center text-xs text-zinc-700">
              Waiting for valid text
            </p>
          ) : (
            <div role="img" aria-label="QR code for the entered text" className="size-full p-[14%]">
              <QRCode
                key={level + text}
                data={text}
                robustness={level}
                foreground="oklch(0 0 0)"
                background="oklch(1 0 0)"
              />
            </div>
          )}
        </div>
        <div className="grid min-w-0 gap-3 text-xs">
          <label className="grid gap-1.5 font-medium">
            Text or URL
            <textarea
              value={text}
              rows={3}
              spellCheck={false}
              autoComplete="off"
              aria-invalid={!!issue}
              aria-describedby={issue ? "qr-error" : undefined}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                setText(e.target.value);
                setFailure("");
              }}
              className="min-w-0 resize-y rounded-lg border border-border bg-bg p-2 text-sm font-normal leading-snug focus-visible:outline-2 focus-visible:outline-ring"
            />
          </label>
          <label className="flex flex-wrap items-center justify-between gap-1.5 font-medium">
            Error correction
            <Select
              value={level}
              className="text-xs"
              onChange={(e) => {
                setLevel(e.target.value as Level);
                setFailure("");
              }}
            >
              {Object.entries(levels).map(([v, label]) => (
                <option value={v} key={v}>
                  {label} ({v})
                </option>
              ))}
            </Select>
          </label>
          {issue ? (
            <p role="alert" id="qr-error" className="text-warning-text">
              {issue}
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                className="px-3"
                type="button"
                aria-label="Download QR code PNG"
                disabled={busy}
                onClick={() => void save("png")}
              >
                <Download />
                PNG
              </Button>
              <Button
                className="px-3"
                type="button"
                aria-label="Download QR code SVG"
                variant="outline"
                disabled={busy}
                onClick={() => void save("svg")}
              >
                SVG
              </Button>
              <CopyAction
                key={level + text}
                text={qrExample(text, level)}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border border-border px-2.5 text-xs"
                label="Copy JSX"
                showLabel
              />
            </div>
          )}
          {failure && (
            <p role="alert" className="text-warning-text">
              {failure}
            </p>
          )}
          <p className="leading-relaxed text-muted-fg">
            Generated locally. Anyone who scans the code can read the text.
          </p>
        </div>
      </div>
    </div>
  );
}
