// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/dialog
"use client";
import { useState } from "react";
import { Dialog } from "radix-ui";

export default function Preview() {
  const [project, setProject] = useState("Atlas redesign");
  const [name, setName] = useState(project);
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setName(project);
        setOpen(next);
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
        <div
          aria-hidden
          className="mb-3 grid size-10 place-items-center rounded-xl font-bold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-400/15"
        >
          {project[0].toUpperCase()}
        </div>
        <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Project name</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <strong className="min-w-0 [overflow-wrap:anywhere]">{project}</strong>
          <Dialog.Trigger className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 font-medium dark:border-white/20">
            Rename
          </Dialog.Trigger>
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60" />
        <Dialog.Content className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100 fixed top-1/2 left-1/2 max-h-[95dvh] w-[min(92vw,22rem)] -translate-x-1/2 -translate-y-1/2 overflow-auto">
          <Dialog.Title className="text-lg font-semibold">Rename project</Dialog.Title>
          <Dialog.Description className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            Use a name your team will recognize.
          </Dialog.Description>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) {
                setProject(name.trim());
                setOpen(false);
              }
            }}
          >
            <input
              aria-label="Project name"
              required
              maxLength={48}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="my-4 h-10 w-full rounded-lg border border-zinc-400 px-3"
            />
            <div className="flex justify-end gap-2">
              <Dialog.Close
                type="button"
                className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 font-medium dark:border-white/20"
              >
                Cancel
              </Dialog.Close>
              <button
                className="cursor-pointer rounded-lg px-3 py-2 font-medium bg-violet-600 text-white"
                disabled={!name.trim()}
              >
                Save
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
