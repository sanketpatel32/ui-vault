// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/menu
"use client";
import { useState } from "react";
import { Menu, MenuButton, MenuItems, MenuItem } from "@headlessui/react";

export default function Preview() {
  const [pinned, setPinned] = useState(false);
  const [copies, setCopies] = useState(0);
  const [archived, setArchived] = useState(false);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-lg text-xs font-bold bg-teal-50 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200"
        >
          DOC
        </span>
        <div className="min-w-0">
          <strong>Launch checklist</strong>
          <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400" role="status">
            {archived ? "Archived" : pinned ? "Pinned to workspace" : "Edited today"} · {copies}{" "}
            {copies === 1 ? "copy" : "copies"}
          </p>
        </div>
        <Menu>
          <MenuButton
            aria-label="Document actions"
            className="ml-auto grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-zinc-200 dark:border-zinc-700 font-bold"
          >
            ···
          </MenuButton>
          <MenuItems
            anchor="bottom end"
            className="z-50 rounded-xl border border-zinc-200 bg-white p-1.5 text-sm text-zinc-950 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 [--anchor-gap:6px] w-44"
          >
            <MenuItem>
              <button
                type="button"
                className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left data-focus:bg-teal-50 data-focus:text-teal-900 dark:data-focus:bg-teal-400/15 dark:data-focus:text-teal-100"
                onClick={() => setCopies((c) => c + 1)}
              >
                Duplicate
              </button>
            </MenuItem>
            <MenuItem disabled={archived}>
              <button
                type="button"
                className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left data-focus:bg-teal-50 data-focus:text-teal-900 dark:data-focus:bg-teal-400/15 dark:data-focus:text-teal-100 data-disabled:opacity-50"
                onClick={() => setPinned(!pinned)}
              >
                {pinned ? "Unpin" : "Pin to workspace"}
              </button>
            </MenuItem>
            <MenuItem>
              <button
                type="button"
                className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left data-focus:bg-teal-50 data-focus:text-teal-900 dark:data-focus:bg-teal-400/15 dark:data-focus:text-teal-100"
                onClick={() => setArchived(!archived)}
              >
                {archived ? "Restore" : "Archive"}
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
      </div>
    </div>
  );
}
