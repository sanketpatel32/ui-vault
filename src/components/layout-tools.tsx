import { useState, type RefObject } from "react";
import { CheckCircle2, CircleAlert, ScanLine, X } from "lucide-react";
import { textSizes, type Viewport } from "@/lib/viewport";
import { describeLayout, inspectFrame, layoutReport, type LayoutResult } from "@/lib/layout-report";
import { CopyButton } from "./copy-button";
import { Modal } from "./modal";
import { Select } from "./ui/input";

export function LayoutTools({
  settings,
  name,
  update,
  workspace,
  link,
  close,
}: {
  settings: Viewport;
  name: string;
  update: (patch: Partial<Viewport>) => void;
  workspace: RefObject<HTMLDivElement | null>;
  link: string;
  close: () => void;
}) {
  const [results, setResults] = useState<LayoutResult[]>();
  function check() {
    if (workspace.current)
      setResults(Array.from(workspace.current.querySelectorAll("iframe"), inspectFrame));
  }
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-border bg-panel px-2 py-2 text-[.8125rem]">
      <label className="flex items-center gap-2">
        Root font size
        <Select
          aria-label="Root font size"
          className="bg-bg"
          value={settings.text}
          onChange={(e) => update({ text: Number(e.target.value) })}
        >
          {textSizes.map((size) => (
            <option key={size} value={size}>
              {size}%
            </option>
          ))}
        </Select>
      </label>
      <label className="flex min-h-9 cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={settings.rtl}
          onChange={(e) => update({ rtl: e.target.checked })}
          className="size-4 accent-accent-solid"
        />
        Right to left
      </label>
      <button type="button" className="vault-control" aria-haspopup="dialog" onClick={check}>
        <ScanLine size={15} />
        Check layout
      </button>
      <button
        type="button"
        className="vault-icon"
        aria-label="Close layout tools"
        title="Close layout tools"
        onClick={close}
      >
        <X size={16} />
      </button>
      {results && (
        <Modal
          title="Layout check"
          className="w-[min(92vw,34rem)]"
          onClose={() => setResults(undefined)}
        >
          <p className="mb-3 text-muted-fg [overflow-wrap:anywhere]">
            {name} · {settings.text}% root font size ·{" "}
            {settings.rtl ? "Right to left" : "Left to right"}
          </p>
          <ul aria-live="polite" className="divide-y divide-border">
            {results.map(({ label, width, height, extra }, i) => {
              const fits = extra && !extra.x;
              const Icon = fits ? CheckCircle2 : CircleAlert;
              return (
                <li key={label} className="flex items-start gap-3 py-4">
                  <Icon
                    size={18}
                    className={
                      fits
                        ? "mt-0.5 shrink-0 text-accent-text"
                        : "mt-0.5 shrink-0 text-warning-text"
                    }
                  />
                  <div>
                    <strong className="font-medium first-letter:uppercase block">
                      {label} · {width} × {height} px
                    </strong>
                    <p className="mt-1 text-sm text-muted-fg">{describeLayout(results[i])}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-muted-fg">
            Measures the document before zoom. Check for clipped text or nested scrolling by eye.
            The report includes the setup link and dimensions only.
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className="vault-control" onClick={check}>
              Run again
            </button>
            <CopyButton
              label="Copy report"
              showLabel
              text={layoutReport(name, link, settings, results)}
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
