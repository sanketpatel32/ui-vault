// UI Vault example · @number-flow/react 0.6.2 (MIT) · 2026-12-28
// https://number-flow.barvian.me/examples/#countdown
"use client";
import { useEffect, useState } from "react";
import NumberFlow, { NumberFlowGroup } from "@number-flow/react";

const durations = [
  [5, "5 seconds"],
  [60, "1 minute"],
  [300, "5 minutes"],
  [1500, "25 minutes"],
  [3600, "1 hour"],
] as const;
const format = { minimumIntegerDigits: 2 };
const timing = { duration: 240, easing: "ease-out" };

export default function Countdown() {
  const [duration, setDuration] = useState(300);
  const [remaining, setRemaining] = useState(duration * 1000);
  const [deadline, setDeadline] = useState<number | null>(null);
  const seconds = Math.ceil(remaining / 1000);
  const running = deadline !== null;
  const ready = remaining === duration * 1000;
  const status = !remaining ? "Time’s up" : running ? "Running" : ready ? "Ready" : "Paused";

  // A late callback (for example after switching tabs) must not extend the timer.
  useEffect(() => {
    if (deadline === null) return;
    let handle: number;
    const tick = () => {
      const left = Math.max(0, deadline - performance.now());
      setRemaining(left);
      if (left === 0) setDeadline(null);
      else handle = window.setTimeout(tick, Math.ceil(left % 1000 || 1000));
    };
    tick();
    return () => window.clearTimeout(handle);
  }, [deadline]);

  function toggle() {
    const now = performance.now();
    if (deadline !== null) {
      setRemaining(Math.max(0, deadline - now));
      setDeadline(null);
    } else {
      const left = remaining || duration * 1000;
      setRemaining(left);
      setDeadline(now + left);
    }
  }
  function reset(value: number) {
    setDeadline(null);
    setDuration(value);
    setRemaining(value * 1000);
  }

  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  const label = parts.map((part) => String(part).padStart(2, "0")).join(":");
  return (
    <section className="@container w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Countdown</h2>
        <select
          aria-label="Timer duration"
          value={duration}
          disabled={running}
          onChange={(event) => reset(Number(event.target.value))}
          className="h-9 max-w-full cursor-pointer rounded-lg border border-zinc-300 bg-white px-2 text-xs disabled:cursor-default disabled:opacity-70 dark:border-zinc-600 dark:bg-zinc-900"
        >
          {durations.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </header>
      <div className="py-6 text-center">
        <div role="timer" aria-label={"Time left " + label}>
          <div
            aria-hidden="true"
            className="flex items-center justify-center font-mono text-[clamp(1rem,16cqi,3.5rem)] font-semibold tracking-tight tabular-nums"
          >
            <NumberFlowGroup>
              {parts.map((part, i) => (
                <NumberFlow
                  key={i}
                  value={part}
                  locales="en"
                  prefix={i ? ":" : undefined}
                  digits={i ? { 1: { max: 5 } } : undefined}
                  format={format}
                  trend={running ? -1 : 0}
                  transformTiming={timing}
                  respectMotionPreference
                />
              ))}
            </NumberFlowGroup>
          </div>
        </div>
        <p role="status" className="mt-1 text-xs font-medium text-teal-700 dark:text-teal-300">
          {status}
        </p>
      </div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-700">
        <div
          className="h-full w-full origin-left rounded-full bg-teal-600 dark:bg-teal-300"
          style={{ transform: "scaleX(" + seconds / duration + ")" }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={toggle}
          className="min-h-10 flex-1 cursor-pointer rounded-xl bg-teal-700 px-4 font-medium text-white dark:bg-teal-300 dark:text-teal-950"
        >
          {running ? "Pause" : !remaining ? "Start again" : ready ? "Start" : "Resume"}
        </button>
        <button
          type="button"
          onClick={() => reset(duration)}
          disabled={ready && !running}
          className="min-h-10 cursor-pointer rounded-xl border border-zinc-300 px-4 font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
        >
          Reset
        </button>
      </div>
    </section>
  );
}
