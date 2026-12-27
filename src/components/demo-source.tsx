import { useEffect, useMemo, useRef, useState } from "react";
import { Search, ChevronDown, ChevronUp, Download, WrapText } from "lucide-react";
import { demoSamples } from "@/lib/demo-media";
import { downloadText } from "@/lib/download";
import { CopyButton } from "./copy-button";
import { Select } from "./ui/input";
import { RouteFallback } from "./route-fallback";

const files = import.meta.glob<string>(
  ["../showcase/*/*/*.{ts,tsx,css}", "!../showcase/_shared/**", "!../showcase/animateui/**"],
  { query: "?raw", import: "default" },
);

function SourceFile({ path }: { path: string }) {
  const [code, setCode] = useState<string | null>();
  useEffect(() => {
    let active = true;
    files[path]()
      .then((value) => {
        if (active) setCode(value);
      })
      .catch(() => {
        if (active) setCode(null);
      });
    return () => {
      active = false;
    };
  }, [path]);
  if (code === undefined) return <RouteFallback />;
  if (code === null)
    return (
      <p role="alert" className="p-6 text-sm text-muted-fg">
        Couldn’t load this file. Reopen Demo code to retry.
      </p>
    );
  return <FileViewer path={path} code={code} />;
}

type Tokens = Awaited<ReturnType<typeof import("@/lib/highlight-demo").highlightDemo>>;

function FileViewer({ code, path }: { code: string; path: string }) {
  const [tokens, setTokens] = useState<Tokens>();
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState(0);
  const [wrap, setWrap] = useState(true);
  const display = useRef<HTMLPreElement>(null);
  const lines = useMemo(() => code.split(/\r?\n/), [code]);
  const results = useMemo(() => {
    const words = query.toLowerCase();
    return words ? lines.flatMap((line, i) => (line.toLowerCase().includes(words) ? [i] : [])) : [];
  }, [lines, query]);
  const selected = results[current];

  useEffect(() => {
    // Keep raw text available instantly and bound highlighting work for large vendored sources.
    if (code.length > 60000) return;
    let active = true;
    import("@/lib/highlight-demo")
      .then((m) => m.highlightDemo(code, path))
      .then((rows) => {
        if (active) setTokens(rows);
      })
      .catch(() => {
        /* plain text stays usable offline */
      });
    return () => {
      active = false;
    };
  }, [code, path]);
  useEffect(() => {
    const area = display.current;
    if (!area || selected === undefined) return;
    const row = area.querySelector<HTMLElement>('[data-line="' + (selected + 1) + '"]');
    if (row) area.scrollTop = row.offsetTop - area.clientHeight / 2 + row.offsetHeight / 2;
  }, [selected, wrap]);
  function move(delta: number) {
    if (results.length) setCurrent((i) => (i + results.length + delta) % results.length);
  }

  const rendered = useMemo(
    () =>
      lines.map((line, i) =>
        tokens?.[i]?.length
          ? tokens[i].map((token, j) => (
              <span key={j} style={{ color: token.color }}>
                {token.content}
              </span>
            ))
          : line,
      ),
    [lines, tokens],
  );
  const fileName = path.split("/").at(-1)!;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 border-b border-border px-3 py-2">
        <div className="mr-auto flex min-w-0 flex-1 basis-52 items-center gap-1">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-bg pl-2.5 pr-2 focus-within:border-ring">
            <Search size={14} className="shrink-0 text-muted-fg" />
            <input
              type="search"
              autoComplete="off"
              value={query}
              placeholder="Find in file"
              aria-label="Find in file"
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrent(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  move(e.shiftKey ? -1 : 1);
                }
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                  setCurrent(0);
                }
              }}
              className="h-8 w-full min-w-0 bg-transparent text-[.8125rem] outline-none placeholder:text-muted-fg"
            />
            {query && (
              <span
                role="status"
                className="shrink-0 whitespace-nowrap text-xs tabular-nums text-muted-fg"
              >
                {results.length ? current + 1 + " / " + results.length : "No match"}
                <span className="sr-only"> matching lines</span>
              </span>
            )}
          </label>
          <button
            className="vault-icon disabled:opacity-40"
            type="button"
            title="Previous matching line"
            aria-label="Previous matching line"
            onClick={() => move(-1)}
            disabled={!results.length}
          >
            <ChevronUp size={16} />
          </button>
          <button
            className="vault-icon disabled:opacity-40"
            type="button"
            title="Next matching line"
            aria-label="Next matching line"
            onClick={() => move(1)}
            disabled={!results.length}
          >
            <ChevronDown size={16} />
          </button>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button
            className="vault-icon aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            type="button"
            title="Wrap lines"
            aria-label="Wrap lines"
            aria-pressed={wrap}
            onClick={() => setWrap(!wrap)}
          >
            <WrapText size={16} />
          </button>
          <button
            className="vault-icon"
            type="button"
            title={"Download " + fileName}
            aria-label={"Download " + fileName}
            onClick={() => downloadText(code, fileName, "text/plain")}
          >
            <Download size={16} />
          </button>
          <CopyButton label="Copy file" text={code} />
        </div>
      </div>
      <pre
        tabIndex={0}
        aria-label={fileName + " source code"}
        ref={display}
        className="relative h-[360px] overflow-auto overscroll-contain bg-[#0d1117] py-3 font-mono text-[.8125rem] leading-relaxed text-[#e6edf3]"
      >
        <code
          className={
            wrap
              ? "block whitespace-pre-wrap [overflow-wrap:anywhere]"
              : "block w-max min-w-full whitespace-pre"
          }
        >
          {rendered.map((line, i) => (
            <span
              key={i}
              data-line={i + 1}
              aria-current={selected === i ? "true" : undefined}
              className="grid min-h-[1lh] grid-cols-[3.25rem_1fr] pr-4 aria-current:bg-sky-400/20 before:select-none before:pr-3 before:text-right before:text-zinc-500 before:content-[attr(data-line)]"
            >
              <span className="min-w-0">{line}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export default function DemoSource({ previewKey }: { previewKey: string }) {
  const folder = "../showcase/" + previewKey.replace("-", "/") + "/";
  const paths = Object.keys(files)
    .filter((path) => path.startsWith(folder))
    .sort();
  if (previewKey.startsWith("itshover-")) {
    const icons = "../showcase/itshover/_icons/";
    paths.push(icons + previewKey.slice("itshover-".length) + ".tsx", icons + "types.ts");
  }
  const [selected, setSelected] = useState(
    previewKey.startsWith("itshover-")
      ? paths[1]
      : paths.includes(folder + "interactive.tsx")
        ? folder + "interactive.tsx"
        : folder + "preview.tsx",
  );
  if (!paths.includes(selected) || !Object.hasOwn(files, selected))
    return <p className="p-6 text-sm">No demo file available. Open the component at its source.</p>;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <Select
          aria-label="Demo file"
          className="min-w-0 max-w-full font-mono text-xs"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          {paths.map((path) => (
            <option key={path} value={path}>
              {path.split("/").at(-1)}
            </option>
          ))}
        </Select>
        <p className="flex-1 basis-60 text-xs leading-relaxed text-muted-fg">
          {Object.hasOwn(demoSamples, previewKey)
            ? "The preview uses local artwork if sample images fail to load. These files keep the original URLs."
            : "Local demo files may import shared styles and utilities. Use the install command for your project."}
        </p>
      </div>
      <SourceFile key={selected} path={selected} />
    </div>
  );
}
