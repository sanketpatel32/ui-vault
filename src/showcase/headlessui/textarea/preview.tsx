// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/textarea
"use client";
import { useState } from "react";
import { Textarea, Field, Label, Button } from "@headlessui/react";

export default function Preview() {
  const [text, setText] = useState("You can now share a project with your team in one click.");
  const [preview, setPreview] = useState(false);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Field>
        <div className="mb-2 flex items-center justify-between">
          <Label className="font-semibold">Release notes</Label>
          <output className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            {text.length} / 160
          </output>
        </div>
        <Textarea
          maxLength={160}
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full min-w-0 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base focus:outline-2 focus:outline-teal-600 sm:text-sm dark:border-zinc-600 resize-y"
          placeholder="What changed?"
        />
      </Field>
      <Button
        type="button"
        className="mt-3 min-h-9 cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white dark:bg-teal-300 dark:text-teal-950"
        aria-expanded={preview}
        onClick={() => setPreview(!preview)}
      >
        {preview ? "Hide preview" : "Preview note"}
      </Button>
      {preview && (
        <p className="mt-3 whitespace-pre-wrap rounded-lg p-3 [overflow-wrap:anywhere] bg-teal-50 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200">
          {text.trim() || "Your note is empty."}
        </p>
      )}
    </div>
  );
}
