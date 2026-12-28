// UI Vault example · Streamdown 2.8.4 (Apache-2.0) · 2026-12-28
// https://streamdown.ai/docs/getting-started
// Tailwind 4: add @source "../node_modules/streamdown/dist/*.js"; to src/styles.css.
"use client";
import { useEffect, useState } from "react";
import { Streamdown } from "streamdown";

const message = [
  "### Release checklist",
  "Here’s what’s left for the **mobile launch**.",
  "- [x] Test keyboard navigation",
  "- [x] Optimize images",
  "- [ ] Confirm translations",
  "",
  "Start with the *checkout flow*. The preview is ready.",
].join("\n");

export default function StreamingMessage() {
  const [position, setPosition] = useState(message.length);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function finish() {
      setPosition(message.length);
      setPlaying(false);
    }
    if (media.matches) {
      finish();
      return;
    }
    const timer = setInterval(() => setPosition((p) => Math.min(message.length, p + 3)), 75);
    media.addEventListener("change", finish);
    return () => {
      clearInterval(timer);
      media.removeEventListener("change", finish);
    };
  }, [playing]);
  useEffect(() => {
    if (position === message.length) setPlaying(false);
  }, [position]);
  return (
    <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-700">
        <h2 className="font-semibold">Streaming Markdown</h2>
        <button
          type="button"
          className="min-h-9 cursor-pointer rounded-lg bg-teal-700 px-3 text-[13px] font-medium text-white dark:bg-teal-300 dark:text-teal-950"
          onClick={() => {
            if (position === message.length) setPosition(1);
            setPlaying(!playing);
          }}
        >
          {playing ? "Pause" : position === message.length ? "Replay" : "Resume"}
        </button>
      </header>
      <div className="min-h-52 p-4">
        <Streamdown mode="streaming" isAnimating={playing}>
          {message.slice(0, position)}
        </Streamdown>
      </div>
      <label className="flex flex-wrap items-center gap-3 border-t border-zinc-200 px-4 py-3 text-xs dark:border-zinc-700">
        <span>Message progress</span>
        <input
          type="range"
          className="min-w-20 flex-1 cursor-pointer accent-teal-600"
          min="1"
          max={message.length}
          value={position}
          onChange={(e) => {
            setPlaying(false);
            setPosition(Number(e.target.value));
          }}
        />
        <span className="tabular-nums">{Math.round((100 * position) / message.length)}%</span>
      </label>
    </section>
  );
}
