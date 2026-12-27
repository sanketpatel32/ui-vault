// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/button
"use client";
import { useState } from "react";
import { Button } from "@headlessui/react";

export default function Preview() {
  const [starred, setStarred] = useState(false);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <strong>icon-kit</strong>
          <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            Public repository
          </p>
        </div>
        <Button
          type="button"
          aria-pressed={starred}
          onClick={() => setStarred(!starred)}
          className={
            "flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 font-medium " +
            (starred
              ? "bg-teal-50 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200 border-current"
              : "border-zinc-200 dark:border-zinc-700")
          }
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill={starred ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          >
            <path d="m12 2 3.1 6.5 7.1.9-5.2 5 1.3 7-6.3-3.3-6.3 3.3 1.3-7-5.2-5 7.1-.9Z" />
          </svg>
          {starred ? "Starred" : "Star"}{" "}
          <span className="border-l border-current/30 pl-2 tabular-nums">
            {starred ? 129 : 128}
          </span>
        </Button>
      </div>
    </div>
  );
}
