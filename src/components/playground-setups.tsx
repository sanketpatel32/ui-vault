import { useState } from "react";
import { BookmarkCheck, SlidersHorizontal, Trash2 } from "lucide-react";
import { setups, saveSetup, useStore } from "@/lib/store";
import { viewportQuery, viewportSettings, type Viewport } from "@/lib/viewport";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Modal } from "./modal";

function summary(view: Viewport) {
  const size = view.screens.length ? view.screens.join(" + ") : view.width + " × " + view.height;
  return [
    size,
    view.split ? "Both themes" : view.theme,
    view.accent !== "default" && view.accent,
    view.ink && view.ink + " text",
    view.text !== 100 && view.text + "% text",
    view.rtl && "RTL",
    view.dots && "Dots",
    view.backdrop &&
      (typeof view.backdrop === "string"
        ? view.backdrop + " background"
        : view.backdrop.shape + " gradient"),
    !view.fit && "Actual size",
  ]
    .filter(Boolean)
    .join(" · ");
}

function SetupDialog({
  settings,
  apply,
  close,
}: {
  settings: Viewport;
  apply: (next: Viewport) => void;
  close: () => void;
}) {
  const saved = useStore(setups);
  const query = viewportQuery(settings);
  const current = saved.find((s) => s.query === query);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<string>();
  return (
    <Modal title="Playground setups" onClose={close} className="w-[min(94vw,33rem)]">
      <p className="leading-relaxed text-muted-fg">
        Reuse these settings on any live component. Form entries and demo interactions stay out of
        saved setups.
      </p>
      <form
        className="my-4 space-y-3 rounded-xl border border-border bg-bg p-3"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            const name = new FormData(event.currentTarget).get("name");
            saveSetup(query, typeof name === "string" ? name : "");
            setNotice("Setup saved.");
            setError("");
          } catch (err) {
            setError((err as Error).message);
            setNotice("");
          }
        }}
      >
        <p className="text-xs leading-relaxed text-muted-fg">{summary(settings)}</p>
        <label className="grid gap-1.5 font-medium">
          Setup name
          <Input
            key={current?.name}
            name="name"
            required
            maxLength={64}
            autoComplete="off"
            placeholder="e.g. Mobile checkout"
            defaultValue={current?.name ?? ""}
            data-initial-focus=""
            aria-invalid={!!error}
            onChange={() => {
              setError("");
              setNotice("");
            }}
          />
        </label>
        {error && (
          <p role="alert" className="text-warning-text">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button type="submit">{current ? "Rename setup" : "Save setup"}</Button>
          {notice && !setups.isTemporary() && (
            <span role="status" className="text-xs text-accent-text">
              {notice}
            </span>
          )}
        </div>
      </form>
      {setups.isTemporary() && (
        <p className="mb-3 text-warning-text" role="alert">
          Storage unavailable. Changes will last until reload.
        </p>
      )}
      {saved.length > 0 && (
        <>
          <h3 className="text-sm font-semibold">Saved setups ({saved.length})</h3>
          <ul className="mt-2 max-h-[38dvh] divide-y divide-border overflow-y-auto overscroll-contain">
            {saved.map((item) => {
              const view = viewportSettings(new URLSearchParams(item.query), "dark");
              return (
                <li key={item.query} className="flex flex-wrap items-center gap-2 py-3">
                  <div className="min-w-0 flex-1 basis-36 [overflow-wrap:anywhere]">
                    <span className="block font-medium">{item.name}</span>
                    <span className="text-xs leading-relaxed text-muted-fg">{summary(view)}</span>
                  </div>
                  {deleting === item.query ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="vault-control"
                        onClick={() => setDeleting(undefined)}
                      >
                        Keep
                      </button>
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => {
                          setups.replace(
                            setups.getSnapshot().filter((row) => row.query !== item.query),
                          );
                          setDeleting(undefined);
                          setNotice("Setup removed.");
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      {current === item ? (
                        <span className="flex items-center gap-1 px-2 text-xs text-accent-text">
                          <BookmarkCheck size={14} />
                          Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="vault-control"
                          aria-label={"Apply " + item.name}
                          onClick={() => {
                            apply(view);
                            close();
                          }}
                        >
                          Apply
                        </button>
                      )}
                      <button
                        type="button"
                        className="vault-icon"
                        aria-label={"Remove " + item.name}
                        title="Remove setup"
                        onClick={() => setDeleting(item.query)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Modal>
  );
}

export function PlaygroundSetups({
  settings,
  apply,
}: {
  settings: Viewport;
  apply: (next: Viewport) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="vault-icon sm:w-auto sm:px-2 text-xs font-medium"
        aria-label="Playground setups"
        title="Save or apply a setup"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontal size={16} />
        <span className="hidden sm:inline">Setups</span>
      </button>
      {open && <SetupDialog settings={settings} apply={apply} close={() => setOpen(false)} />}
    </>
  );
}
