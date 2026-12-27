// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/dialog
"use client";
import { useState } from "react";
import { Button, Dialog, DialogPanel, DialogTitle, Field, Label, Input } from "@headlessui/react";

export default function Preview() {
  const [name, setName] = useState("Studio handbook");
  const [draft, setDraft] = useState(name);
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">Project name</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <strong className="min-w-0 [overflow-wrap:anywhere]">{name}</strong>
        <Button
          className="min-h-9 cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white dark:bg-teal-300 dark:text-teal-950"
          onClick={() => {
            setDraft(name);
            setOpen(true);
          }}
        >
          Rename
        </Button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
          <DialogPanel className="w-full max-w-sm rounded-2xl bg-white p-5 text-zinc-950 shadow-xl dark:bg-zinc-900 dark:text-white">
            <DialogTitle className="text-lg font-semibold">Rename project</DialogTitle>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) {
                  setName(draft.trim());
                  setOpen(false);
                }
              }}
            >
              <Field className="my-4">
                <Label className="mb-1 block text-sm">New name</Label>
                <Input
                  autoFocus
                  className="w-full min-w-0 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base focus:outline-2 focus:outline-teal-600 sm:text-sm dark:border-zinc-600"
                  maxLength={40}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
              </Field>
              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  className="cursor-pointer text-sm"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!draft.trim()}
                  className="min-h-9 cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white dark:bg-teal-300 dark:text-teal-950 disabled:opacity-50"
                >
                  Save
                </Button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
