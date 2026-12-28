// UI Vault example · Streamdown 2.8.4 (Apache-2.0) · 2026-12-28
// https://streamdown.ai/docs/plugins/code
// Tailwind 4: add @source "../node_modules/streamdown/dist/*.js"; to src/styles.css.
// Add @source "../node_modules/@streamdown/code/dist/*.js"; as well.
"use client";
import { useState } from "react";
import { Streamdown } from "streamdown";
import { code } from "@streamdown/code";

const snippets = [
  [
    "TypeScript",
    "ts",
    'function greeting(name: string) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greeting("Iris"));',
  ],
  [
    "Python",
    "python",
    "def greeting(name: str) -> str:\n    return f'Hello, {name}!'\n\nprint(greeting('Iris'))",
  ],
  ["CSS", "css", ".greeting {\n  display: grid;\n  gap: 0.75rem;\n  color: #0f766e;\n}"],
];
export default function CodeReply() {
  const [choice, setChoice] = useState(0);
  const [, syntax, snippet] = snippets[choice];
  return (
    <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-700">
        <h2 className="font-semibold">Code response</h2>
        <select
          aria-label="Code language"
          className="h-9 min-w-0 max-w-full cursor-pointer rounded-lg border border-zinc-300 bg-transparent px-2 text-sm dark:border-zinc-600"
          value={choice}
          onChange={(e) => setChoice(Number(e.target.value))}
        >
          {snippets.map(([label], i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
      </header>
      <div className="min-w-0 p-3">
        <Streamdown mode="static" plugins={{ code }}>
          {["```" + syntax, snippet, "```"].join("\n")}
        </Streamdown>
      </div>
    </section>
  );
}
