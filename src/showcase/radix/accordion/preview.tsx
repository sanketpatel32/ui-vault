// UI Vault example · Radix Primitives 1.6.7 (MIT) · 2026-12-28
// https://www.radix-ui.com/primitives/docs/components/accordion
"use client";

import { Accordion } from "radix-ui";
const faq = [
  [
    "What files are included?",
    "The handoff includes the design file, icons and a PDF with spacing and color guidelines.",
  ],
  [
    "Can I change the typeface?",
    "Yes. Change the font in the text styles before exporting the final layouts.",
  ],
  ["Where are the icons?", "Look in the Assets page for the full set of editable vectors."],
];
export default function Preview() {
  return (
    <Accordion.Root
      type="single"
      collapsible
      defaultValue="0"
      className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
    >
      {faq.map(([q, a], index) => (
        <Accordion.Item
          key={q}
          value={String(index)}
          className="border-b last:border-0 border-zinc-200 dark:border-white/10"
        >
          <Accordion.Header>
            <Accordion.Trigger className="group flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 text-left font-semibold">
              {q}
              <span
                aria-hidden
                className="text-xl text-violet-700 dark:text-violet-300 group-aria-expanded:rotate-45"
              >
                +
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <p className="pb-3 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
