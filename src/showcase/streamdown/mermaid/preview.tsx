// UI Vault example · Streamdown 2.8.4 (Apache-2.0) · 2026-12-28
// https://streamdown.ai/docs/plugins/mermaid
// Tailwind 4: add @source "../node_modules/streamdown/dist/*.js"; to src/styles.css.
// Add @source "../node_modules/@streamdown/mermaid/dist/*.js"; as well.
"use client";
import { useState } from "react";
import { Streamdown } from "streamdown";
import { mermaid } from "@streamdown/mermaid";

const diagrams = [
  ["Review flow", "flowchart TD\n  A[Draft] --> B[Review]\n  B --> C[Publish]\n  B --> A"],
  [
    "Message exchange",
    "sequenceDiagram\n  Client->>Server: Request\n  Server-->>Client: First chunk\n  Server-->>Client: Final chunk",
  ],
  [
    "Delivery states",
    "stateDiagram-v2\n  [*] --> Queued\n  Queued --> Sent\n  Sent --> Delivered\n  Delivered --> [*]",
  ],
];

export default function DiagramReply() {
  const [choice, setChoice] = useState(0);
  const [source, setSource] = useState(false);
  return (
    <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-700">
        <select
          aria-label="Example diagram"
          className="h-9 min-w-0 max-w-full cursor-pointer rounded-lg border border-zinc-300 bg-transparent px-2 text-sm dark:border-zinc-600"
          value={choice}
          onChange={(e) => setChoice(Number(e.target.value))}
        >
          {diagrams.map(([label], index) => (
            <option key={label} value={index}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="min-h-9 cursor-pointer rounded-lg bg-teal-700 px-3 text-[13px] font-medium text-white dark:bg-teal-300 dark:text-teal-950"
          onClick={() => setSource(!source)}
        >
          {source ? "Show diagram" : "View source"}
        </button>
      </header>
      <div className="overflow-auto p-3 [&_[data-streamdown=mermaid-block]]:my-0 [&_[data-streamdown=mermaid]]:bg-zinc-50 dark:[&_[data-streamdown=mermaid]]:invert dark:[&_[data-streamdown=mermaid]]:hue-rotate-180">
        {source ? (
          <pre className="overflow-auto p-2 text-xs leading-relaxed">{diagrams[choice][1]}</pre>
        ) : (
          <Streamdown
            key={choice}
            mode="static"
            plugins={{ mermaid }}
            mermaid={{ config: { securityLevel: "strict", theme: "default" } }}
            controls={{ mermaid: false }}
          >
            {["```mermaid", diagrams[choice][1], "```"].join("\n")}
          </Streamdown>
        )}
      </div>
    </section>
  );
}
