// UI Vault example · Streamdown 2.8.4 (Apache-2.0) · 2026-12-28
// https://streamdown.ai/docs/plugins/cjk
// Tailwind 4: add @source "../node_modules/streamdown/dist/*.js"; to src/styles.css.
// Add @source "../node_modules/@streamdown/cjk/dist/*.js"; as well.
"use client";
import { useState } from "react";
import { Streamdown } from "streamdown";
import { cjk } from "@streamdown/cjk";

const examples = [
  ["日本語", "ja", "今日は**晴れ。**午後は公園で本を読みます。"],
  ["中文", "zh", "今天的主题是**排版。**我们一起看看标点和粗体。"],
  ["한국어", "ko", "오늘은 **맑음.**오후에는 공원에서 책을 읽어요."],
];

export default function Emphasis() {
  const [choice, setChoice] = useState(0);
  const [, lang, text] = examples[choice];
  return (
    <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-700">
        <h2 className="font-semibold">CJK emphasis</h2>
        <select
          aria-label="Example language"
          className="h-9 min-w-0 max-w-full cursor-pointer rounded-lg border border-zinc-300 bg-transparent px-2 text-sm dark:border-zinc-600"
          value={choice}
          onChange={(e) => setChoice(Number(e.target.value))}
        >
          {examples.map(([label, code], i) => (
            <option key={code} value={i} lang={code}>
              {label}
            </option>
          ))}
        </select>
      </header>
      <div className="space-y-4 p-4 leading-relaxed">
        <div>
          <h3 className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">Markdown</h3>
          <code lang={lang} className="block rounded-lg bg-zinc-100 p-3 text-sm dark:bg-zinc-800">
            {text}
          </code>
        </div>
        <div>
          <h3 className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Without plugin
          </h3>
          <div lang={lang}>
            <Streamdown mode="static">{text}</Streamdown>
          </div>
        </div>
        <div>
          <h3 className="mb-1 text-xs font-medium text-teal-700 dark:text-teal-300">
            With CJK plugin
          </h3>
          <div lang={lang} className="[&_[data-streamdown=strong]]:bg-teal-500/20">
            <Streamdown mode="static" plugins={{ cjk }}>
              {text}
            </Streamdown>
          </div>
        </div>
      </div>
    </section>
  );
}
