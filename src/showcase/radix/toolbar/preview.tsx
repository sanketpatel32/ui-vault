// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/toolbar
"use client";
import { useState } from "react";
import { Toolbar } from "radix-ui";

export default function Preview() {
  const [formats, setFormats] = useState(["Bold"]);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Toolbar.Root aria-label="Formatting">
        <Toolbar.ToggleGroup
          type="multiple"
          aria-label="Text styles"
          value={formats}
          onValueChange={setFormats}
          className="flex gap-1.5"
        >
          {["Bold", "Italic", "Underline"].map((f, i) => (
            <Toolbar.ToggleItem
              key={f}
              value={f}
              aria-label={f}
              className={
                "size-10 cursor-pointer rounded-lg text-base " +
                ["font-bold", "italic", "underline"][i] +
                (formats.includes(f)
                  ? " bg-violet-600 text-white"
                  : " bg-zinc-100 dark:bg-zinc-800")
              }
            >
              {f[0]}
            </Toolbar.ToggleItem>
          ))}
        </Toolbar.ToggleGroup>
      </Toolbar.Root>
      <p
        style={{
          fontWeight: formats.includes("Bold") ? 700 : 400,
          fontStyle: formats.includes("Italic") ? "italic" : "normal",
          textDecoration: formats.includes("Underline") ? "underline" : "none",
        }}
        className="mt-4 border-t pt-4 text-xl border-zinc-200 dark:border-white/10"
      >
        Make room for ideas.
      </p>
    </div>
  );
}
