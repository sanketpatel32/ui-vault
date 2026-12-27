// UI Vault example · react-resizable-panels 4.12.3 (MIT) · 2026-12-28
// https://github.com/bvaughn/react-resizable-panels/tree/4.12.3#separator
"use client";
import { useState } from "react";
import { Group, Panel, Separator, useGroupRef } from "react-resizable-panels";

export default function NoteEditor() {
  const ref = useGroupRef();
  const [note, setNote] = useState(
    "Field notes\nThe best time to explore the dunes is just after sunrise. Bring water and a windproof jacket.",
  );
  const [title, ...lines] = note.split("\n");
  return (
    <section
      aria-label="Live note editor"
      className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-700">
        <h2 className="font-semibold">Notes</h2>
        <div className="flex gap-1">
          {["Write", "Equal", "Read"].map((name, i) => (
            <button
              type="button"
              key={name}
              className="cursor-pointer rounded-md border border-zinc-300 px-2 py-1.5 text-xs dark:border-zinc-600"
              onClick={() => ref.current?.setLayout({ editor: 70 - 20 * i, preview: 30 + 20 * i })}
            >
              {name}
            </button>
          ))}
        </div>
      </header>
      <Group orientation="vertical" groupRef={ref} style={{ height: 282 }}>
        <Panel id="editor" minSize="25%" defaultSize="45%">
          <textarea
            aria-label="Note text. The first line becomes the title."
            value={note}
            spellCheck={false}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Title on the first line, then your note"
            className="block size-full resize-none bg-transparent p-3 font-mono text-base sm:text-[13px] leading-relaxed outline-offset-[-3px] focus:outline-2 focus:outline-amber-500"
          />
        </Panel>
        <Separator
          aria-label="Resize note editor"
          className="grid h-3 place-items-center bg-zinc-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-500 dark:bg-zinc-700"
        >
          <span className="h-1 w-8 rounded-full bg-zinc-500 dark:bg-zinc-300" />
        </Separator>
        <Panel id="preview" minSize="25%">
          <article
            aria-label="Note preview"
            className="min-h-full bg-amber-50 p-4 text-stone-900 [overflow-wrap:anywhere]"
          >
            <h3 className="font-serif text-2xl font-semibold tracking-tight">
              {title || "Untitled"}
            </h3>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed">{lines.join("\n")}</p>
          </article>
        </Panel>
      </Group>
    </section>
  );
}
