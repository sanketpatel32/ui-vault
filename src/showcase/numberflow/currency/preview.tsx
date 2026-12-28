// UI Vault example · @number-flow/react 0.6.2 (MIT) · 2026-12-28
// https://number-flow.barvian.me/
"use client";
import { useRef, useState } from "react";
import NumberFlow, { type Format } from "@number-flow/react";

const locales = ["en-IN", "en-US", "de-DE", "fr-FR", "ja-JP", "pt-BR"];
const currencies = ["INR", "USD", "EUR", "JPY", "GBP", "BRL"];
const field =
  "h-10 w-full min-w-0 cursor-pointer rounded-lg border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-600 dark:bg-zinc-900";

function CopyFormat({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      const field = button.current?.closest("section")?.querySelector("textarea");
      field?.focus();
      field?.select();
      setStatus("Copy the selected code");
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        ref={button}
        type="button"
        onClick={copy}
        disabled={!text}
        className="min-h-9 cursor-pointer rounded-lg bg-teal-700 px-3 text-xs font-medium text-white disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
      >
        Copy code
      </button>
      <span role="status" className="text-xs">
        {status}
      </span>
    </div>
  );
}

export default function PriceFormat() {
  const [input, setInput] = useState("1234567.89");
  const [locale, setLocale] = useState("en-IN");
  const [currency, setCurrency] = useState("INR");
  const [compact, setCompact] = useState(false);
  const [code, setCode] = useState<"React" | "Intl">("React");
  const amount = Number(input);
  const valid = input !== "" && Number.isFinite(amount) && Math.abs(amount) <= 9999999999;
  const format: Format = {
    style: "currency",
    currency,
    ...(compact ? { notation: "compact", maximumFractionDigits: 1 } : {}),
  };
  const text = valid ? new Intl.NumberFormat(locale, format).format(amount) : "";
  const options = JSON.stringify(format, null, 2);
  const snippet =
    code === "React"
      ? `"use client";
import NumberFlow from "@number-flow/react";

export default function Price({ amount = ${amount} }) {
  return <NumberFlow value={amount} locales="${locale}" format={${options.replaceAll("\n", "\n  ")}} />;
}`
      : 'new Intl.NumberFormat("' + locale + '", ' + options + ").format(" + amount + ");";
  return (
    <section className="@container w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="grid gap-2 p-4">
        <h2 className="font-semibold">Currency formatter</h2>
        <div className="grid min-h-16 min-w-0 grid-cols-1 place-items-center rounded-xl bg-teal-50 p-2 text-teal-900 dark:bg-teal-300/10 dark:text-teal-200">
          {valid ? (
            <div
              className="w-full overflow-x-auto text-center font-semibold tabular-nums"
              style={{ fontSize: "clamp(0.75rem, " + 117 / text.length + "cqi, 2.25rem)" }}
            >
              <NumberFlow
                aria-hidden="true"
                value={amount}
                locales={locale}
                format={format}
                respectMotionPreference
                transformTiming={{ duration: 240, easing: "ease-out" }}
              />
              <span className="sr-only" role="status">
                {text}
              </span>
            </div>
          ) : (
            <p role="alert" className="px-1 text-xs">
              Enter an amount between −9,999,999,999 and 9,999,999,999.
            </p>
          )}
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-3 @min-[26rem]:grid-cols-[1.5fr_1fr_1fr]">
          <label className="col-span-2 grid min-w-0 gap-1 text-xs @min-[26rem]:col-span-1">
            Amount
            <input
              className={field + " cursor-text"}
              type="number"
              step="any"
              value={input}
              aria-invalid={!valid}
              onChange={(e) => setInput(e.target.value)}
            />
          </label>
          <label className="grid min-w-0 gap-1 text-xs">
            Locale
            <select className={field} value={locale} onChange={(e) => setLocale(e.target.value)}>
              {locales.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="grid min-w-0 gap-1 text-xs">
            Currency
            <select
              className={field}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {currencies.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex min-h-8 cursor-pointer items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={compact}
            onChange={(e) => setCompact(e.target.checked)}
            className="size-4 accent-teal-700"
          />
          Compact numbers
        </label>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Formatting only. The amount stays the same in every currency.
        </p>
      </div>
      <div className="space-y-2 border-t border-zinc-200 p-4 dark:border-zinc-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CopyFormat key={valid ? snippet : ""} text={valid ? snippet : ""} />
          <div className="flex gap-1" role="group" aria-label="Code format">
            {(["React", "Intl"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={code === item}
                onClick={() => setCode(item)}
                className="min-h-8 cursor-pointer rounded-lg px-3 text-xs font-medium aria-pressed:bg-zinc-200 dark:aria-pressed:bg-zinc-700"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <textarea
          readOnly
          aria-label={code + " formatting code"}
          rows={4}
          onFocus={(e) => e.target.select()}
          value={valid ? snippet : ""}
          placeholder="Enter a valid amount to generate code."
          className="block w-full resize-y rounded-xl bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-teal-100"
        />
      </div>
    </section>
  );
}
