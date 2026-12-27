import { useCallback, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ArrowUp, ChevronLeft, ChevronRight, MousePointer2, Pin, PinOff, X } from "lucide-react";
import {
  framePoint,
  measureElement,
  nextElement,
  styleCss,
  styleChanges,
  styleSample,
  type StyleSample,
  type Measurement,
} from "@/lib/inspect";
import { CopyButton } from "./copy-button";

function StyleValue({ name, value }: { name: string; value: string }) {
  return (
    <code className="select-all [overflow-wrap:anywhere]">
      {name.endsWith("color") && value !== "Unavailable" && (
        <span
          aria-hidden
          className="mr-1.5 inline-block size-3 rounded-sm border border-border align-middle"
          style={{ backgroundColor: value }}
        />
      )}
      {value}
    </code>
  );
}

export function StyleInspector({
  workspace,
  name,
  pinned,
  pin,
  close,
}: {
  workspace: RefObject<HTMLDivElement | null>;
  name: string;
  pinned?: StyleSample;
  pin: (sample?: StyleSample) => void;
  close: () => void;
}) {
  const [frames, setFrames] = useState<HTMLIFrameElement[]>([]);
  const [pick, setPick] = useState<Measurement>();
  const [error, setError] = useState("");
  const details = useRef<HTMLDivElement>(null);
  // The portal targets exist only once the canvas and this panel are mounted.
  const attach = useCallback(
    (panel: HTMLElement | null) => {
      if (!panel || !workspace.current) return;
      const list = Array.from(workspace.current.querySelectorAll("iframe"));
      setFrames(list);
      for (const frame of list) frame.tabIndex = -1;
      return () => {
        for (const frame of list) frame.removeAttribute("tabindex");
      };
    },
    [workspace],
  );

  function select(frame: HTMLIFrameElement, point?: { x: number; y: number }, reverse = false) {
    const doc = frame.contentDocument;
    if (!doc || doc.querySelector("[data-preview-error]")) {
      setError("Preview unavailable. Try replaying the demo.");
      return;
    }
    if (!doc.querySelector(".preview-dots") || doc.querySelector("[data-route-loading]")) {
      setError("Still loading. Choose an element once the demo appears.");
      return;
    }
    const node = point
      ? doc.elementFromPoint(point.x, point.y)
      : nextElement(doc, pick?.frame === frame ? pick.node : undefined, reverse);
    if (!node || node.matches("html, body, #root, .preview-dots")) {
      setError("Choose a visible element inside the demo.");
      return;
    }
    setError("");
    setPick(measureElement(node, frame));
    details.current?.scrollTo(0, 0);
  }

  const parent = pick?.node.parentElement;
  const css = pick && styleCss(pick.styles);
  const sample = pick && styleSample(pick, name);
  const changes = pinned && sample && styleChanges(pinned, sample);
  return (
    <aside
      ref={attach}
      aria-label="Style inspector"
      className="flex max-h-[38dvh] min-h-0 shrink-0 flex-col border-t border-border bg-panel text-sm lg:max-h-none lg:w-80 lg:border-l lg:border-t-0"
    >
      {frames.map((frame, i) =>
        createPortal(
          <button
            type="button"
            className="absolute inset-0 z-10 cursor-crosshair focus-visible:-outline-offset-2"
            aria-label={
              "Inspect " + (frame.closest("section")?.getAttribute("aria-label") ?? "preview")
            }
            aria-describedby="inspect-hint"
            onClick={(event) =>
              select(
                frame,
                event.detail
                  ? framePoint(frame.getBoundingClientRect(), frame, event.clientX, event.clientY)
                  : undefined,
              )
            }
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                select(frame, undefined, e.key === "ArrowLeft");
              }
            }}
          >
            {pick?.frame === frame && (
              <span
                aria-hidden
                className="pointer-events-none absolute rounded-sm outline-2 outline-offset-2 outline-accent-solid ring-2 ring-white"
                style={pick.box}
              />
            )}
          </button>,
          frame.parentElement!,
          String(i),
        ),
      )}
      <div className="flex items-center gap-1 border-b border-border px-3 py-1.5">
        <MousePointer2 size={15} aria-hidden />
        <h2 className="mr-auto pl-1 font-semibold">Inspect</h2>
        {(sample || pinned) && (
          <button
            type="button"
            className="vault-control text-xs aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-label={pinned ? "Unpin styles" : "Pin styles to compare"}
            title={pinned ? "Unpin styles" : "Pin styles to compare"}
            aria-pressed={!!pinned}
            onClick={() => {
              pin(pinned ? undefined : sample);
              details.current?.scrollTo(0, 0);
            }}
          >
            {pinned ? <PinOff size={14} /> : <Pin size={14} />}
            <span className="max-[350px]:sr-only">{pinned ? "Unpin" : "Pin"}</span>
          </button>
        )}
        {css && <CopyButton key={css} text={css} label="Copy CSS" showLabel className="text-xs" />}
        <button type="button" className="vault-icon" aria-label="Close inspector" onClick={close}>
          <X size={16} />
        </button>
      </div>
      <p
        id="inspect-hint"
        className={pick ? "sr-only" : "p-4 text-[.8125rem] leading-relaxed text-muted-fg"}
      >
        {pinned
          ? "Pick an element to compare with " + pinned.title + "."
          : "Pick an element in a preview to see its size and CSS."}{" "}
        With a keyboard, focus a preview and use the left and right arrows.
      </p>
      {error && (
        <p role="status" className="px-4 py-2 text-xs text-warning-text">
          {error}
        </p>
      )}
      {pick && (
        <>
          <div className="flex items-center gap-1 border-b border-border px-3 py-2">
            <div role="status" className="mr-auto min-w-0 text-xs">
              <p className="truncate font-medium">
                <code className="text-accent-text">&lt;{pick.tag}&gt;</code> · {pick.size}
              </p>
              <p className="mt-1 capitalize text-muted-fg">{pick.label}</p>
            </div>
            <button
              type="button"
              className="vault-icon"
              title="Parent element"
              aria-label="Parent element"
              disabled={!parent || parent.matches(".preview-dots, #root, body")}
              onClick={() => {
                if (parent?.isConnected) {
                  setError("");
                  setPick(measureElement(parent, pick.frame));
                  details.current?.scrollTo(0, 0);
                }
              }}
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              className="vault-icon"
              title="Previous element"
              aria-label="Previous element"
              onClick={() => select(pick.frame, undefined, true)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="vault-icon"
              title="Next element"
              aria-label="Next element"
              onClick={() => select(pick.frame)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <div
            ref={details}
            tabIndex={0}
            className="min-h-0 overflow-y-auto overscroll-contain px-4 text-xs focus-visible:-outline-offset-2"
          >
            {changes && pinned && (
              <section className="space-y-3 py-3">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-semibold" aria-live="polite">
                    Changes ({changes.rows.length})
                  </h3>
                  {!!changes.rows.length && (
                    <CopyButton
                      key={changes.report}
                      text={changes.report}
                      label="Copy changes"
                      showLabel
                      className="text-xs"
                    />
                  )}
                </div>
                <p className="leading-relaxed text-muted-fg [overflow-wrap:anywhere]">
                  Pinned · {pinned.title}
                </p>
                {changes.rows.length ? (
                  <dl className="divide-y divide-border border-y border-border">
                    {changes.rows.map(({ name, before, after }) => (
                      <div key={name} className="space-y-1 py-2.5">
                        <dt className="font-medium">{name}</dt>
                        <dd className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-2 gap-y-1 text-muted-fg">
                          <span>Pinned</span>
                          <StyleValue name={name} value={before} />
                          <span>Current</span>
                          <span className="text-fg">
                            <StyleValue name={name} value={after} />
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="leading-relaxed">
                    The measured styles match. Pick another element or switch previews to compare.
                  </p>
                )}
                <p className="leading-relaxed text-muted-fg">
                  Copy CSS uses the current element. Unpin to see all its properties.
                </p>
              </section>
            )}
            {!changes &&
              pick.styles.map(({ title, rows }) => (
                <section key={title} className="border-b border-border py-3">
                  <h3 className="mb-2 font-semibold">{title}</h3>
                  <dl className="space-y-2">
                    {rows.map(({ name, value }) => (
                      <div className="flex items-start justify-between gap-3" key={name}>
                        <dt className="shrink-0 text-muted-fg">{name}</dt>
                        <dd className="min-w-0 text-right">
                          <StyleValue name={name} value={value} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            {!changes && (
              <p className="py-3 leading-relaxed text-muted-fg">
                Measured before zoom. Copy CSS exports these properties without fixed dimensions.
              </p>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
