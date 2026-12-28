import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SidePanel } from "./side-panel";

export default function Preview() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const scenes = [
    ["ridgeline", "Mountain lake"],
    ["balloon", "Balloon flight"],
    ["flight", "Above the clouds"],
  ];
  const [file, title] = scenes[index];
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-panel py-5">
      <SidePanel
        panelOpen={open}
        handlePanelOpen={() => setOpen(!open)}
        renderButton={(toggle) => (
          <button
            type="button"
            aria-expanded={open}
            onClick={toggle}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-2 text-sm font-medium text-white"
          >
            {open ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            {open ? "Close gallery" : "Open gallery"}
          </button>
        )}
      >
        <figure className="space-y-3 p-4 pt-1">
          <img
            className={
              "aspect-video w-full rounded-lg " +
              (index === 0 ? "object-cover" : "object-contain bg-slate-800 p-3")
            }
            src={import.meta.env.BASE_URL + "demo-samples/" + file + ".svg"}
            alt={title}
          />
          <figcaption className="flex flex-wrap items-center justify-between gap-2 text-sm text-white">
            <span aria-live="polite">
              {title} · {index + 1} / {scenes.length}
            </span>
            <button
              type="button"
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-3"
              onClick={() => setIndex((index + 1) % scenes.length)}
            >
              Next <ChevronRight size={14} />
            </button>
          </figcaption>
        </figure>
      </SidePanel>
    </div>
  );
}
