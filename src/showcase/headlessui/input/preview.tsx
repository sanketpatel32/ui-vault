// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/input
"use client";
import { useState } from "react";
import { Input, Label, Field, Description } from "@headlessui/react";

export default function Preview() {
  const [slug, setSlug] = useState("studio-north");
  const valid = /^[a-z0-9][a-z0-9-]{1,22}[a-z0-9]$/.test(slug);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Field>
        <Label className="mb-2 block font-semibold">Workspace address</Label>
        <div className="flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 pl-3 focus-within:outline-2 focus-within:outline-teal-600">
          <span className="shrink-0 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            teams.example/
          </span>
          <Input
            className="min-w-0 flex-1 bg-transparent py-2.5 pr-2 font-medium outline-none"
            autoComplete="off"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            maxLength={24}
            invalid={!valid}
          />
        </div>
        <Description
          className="mt-3 text-xs leading-5 text-zinc-600 dark:text-zinc-400"
          aria-live="polite"
        >
          {valid
            ? "✓ teams.example/" + slug
            : "Use 3–24 lowercase letters, digits or internal hyphens."}
        </Description>
      </Field>
    </div>
  );
}
