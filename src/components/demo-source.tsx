import { useEffect, useMemo, useRef, useState } from "react";
import { Search, ChevronDown, ChevronUp, Download, WrapText } from "lucide-react";
import { entryById } from "@/lib/registry";
import { CodeBlock } from "./code-block";
import { demoSamples } from "@/lib/demo-media";
import { downloadText } from "@/lib/download";
import { CopyButton } from "./copy-button";
import { codeLink, fileKey, lineRange, type CodeRequest } from "@/lib/code-link";
import { Input, Select } from "./ui/input";
import { RouteFallback } from "./route-fallback";

const files = import.meta.glob<string>(
  ["../showcase/*/*/*.{ts,tsx,css}", "!../showcase/_shared/**", "!../showcase/animateui/**"],
  { query: "?raw", import: "default" },
);

type FileProps = { path: string; previewKey: string; requestedLines?: string | null };

function SourceFile(props: FileProps) {
  const { path } = props;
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
  return <FileViewer {...props} code={code} />;
}

type Tokens = Awaited<ReturnType<typeof import("@/lib/highlight-demo").highlightDemo>>;

function FileViewer({ code, path, previewKey, requestedLines }: FileProps & { code: string }) {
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
  const [range, setRange] = useState<string[] | null>(() => {
    if (requestedLines == null) return null;
    return lineRange(requestedLines, lines.length) ? requestedLines.split("-") : ["", ""];
  });
  const marked = useRef<string[] | null>(null);
  const picked = range && lineRange(range.join("-"), lines.length);
  const firstLine = picked?.first;

  function rememberSelection() {
    const selection = window.getSelection();
    marked.current = null;
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const { startContainer, endContainer } = selection.getRangeAt(0);
    function numberOf(node: Node) {
      if (!display.current?.contains(node)) return;
      const el = node instanceof Element ? node : node.parentElement;
      return el?.closest<HTMLElement>("[data-line]")?.dataset.line;
    }
    const first = numberOf(startContainer),
      last = numberOf(endContainer);
    if (first && last) {
      if (range) setRange([first, last]);
      else marked.current = [first, last];
    }
  }

  function toggleLines() {
    const currentLine = String((selected ?? 0) + 1);
    setRange(range ? null : (marked.current ?? [currentLine, currentLine]));
    marked.current = null;
  }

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

  useEffect(() => {
    const area = display.current;
    if (!area || !firstLine) return;
    const row = area.querySelector<HTMLElement>('[data-line="' + firstLine + '"]');
    if (row) area.scrollTop = row.offsetTop - 10;
  }, [firstLine, wrap]);

  useEffect(() => {
    const area = display.current;
    if (requestedLines && area && area.getBoundingClientRect().bottom > window.innerHeight)
      area.scrollIntoView({ block: "center" });
  }, [requestedLines]);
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
            type="button"
            className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-pressed={!!range}
            onClick={toggleLines}
            title="Copy or link to lines"
          >
            Lines
          </button>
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
      {range && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/40 px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {["From", "To"].map((label, i) => (
              <label key={label} className="flex items-center gap-1.5">
                {label}
                <Input
                  type="number"
                  min={1}
                  max={lines.length}
                  inputMode="numeric"
                  aria-label={label + " line"}
                  className="h-9 w-[4.5rem] px-1.5 text-sm tabular-nums"
                  value={range[i]}
                  onChange={(e) => {
                    const next = range.slice();
                    next[i] = e.target.value;
                    if (i === 0 && Number(next[0]) > Number(next[1])) next[1] = next[0];
                    setRange(next);
                  }}
                />
              </label>
            ))}
            <span className="text-muted-fg">of {lines.length}</span>
          </div>
          {picked ? (
            <div className="ml-auto flex flex-wrap items-center gap-2" key={range.join("-")}>
              <CopyButton
                showLabel
                label="Copy lines"
                text={lines.slice(picked.first - 1, picked.last).join("\n") || "\n"}
              />
              <CopyButton
                showLabel
                label="Copy link"
                text={codeLink(
                  new URL(import.meta.env.BASE_URL, window.location.origin),
                  previewKey,
                  path,
                  range.join("-"),
                )}
              />
            </div>
          ) : (
            <span role="status" className="text-warning-text">
              Choose a range from 1 to {lines.length}.
            </span>
          )}
        </div>
      )}
      <pre
        onPointerUp={rememberSelection}
        onKeyUp={rememberSelection}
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
              data-picked={
                picked && i + 1 >= picked.first && i + 1 <= picked.last ? "true" : undefined
              }
              aria-current={selected === i ? "true" : undefined}
              className="grid min-h-[1lh] grid-cols-[3.25rem_1fr] pr-4 data-[picked=true]:bg-teal-400/15 aria-current:bg-sky-400/20 before:select-none before:pr-3 before:text-right before:text-zinc-500 before:content-[attr(data-line)]"
            >
              <span className="min-w-0">{line}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

type ProjectSource = Awaited<ReturnType<typeof import("@/lib/project-archive").projectSource>>;

function Setup({ path, install, styles }: { path: string; install: string; styles: string }) {
  const name = path
    .split("/")
    .at(-1)!
    .replace(/\.tsx$/, "");
  const usage =
    'import Example from "./' +
    name +
    '";\n\nexport default function App() {\n  return <Example />;\n}';
  return (
    <details className="border-b border-border px-4 py-3 text-[.8125rem]">
      <summary className="cursor-pointer font-medium text-accent-text">
        Install and use in a React app
      </summary>
      <div className="mt-3 space-y-3 text-muted-fg">
        <p>Start with React 19 and Tailwind CSS 4. Install the same packages as the project ZIP.</p>
        <CodeBlock code={install} />
        {styles && (
          <>
            <p>
              Paste these lines into src/styles.css after the Tailwind import. Keep your own theme
              colors if you already define them.
            </p>
            <div className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-border bg-bg p-3">
              <pre className="min-w-0 flex-1 basis-60 whitespace-pre-wrap text-xs leading-relaxed text-fg [overflow-wrap:anywhere]">
                {styles}
              </pre>
              <CopyButton text={styles} label="Copy CSS" />
            </div>
          </>
        )}
        <p>Download the TSX file next to your app file. Import it as a default export.</p>
        <div className="flex items-start justify-between gap-2 rounded-lg border border-border bg-bg p-3">
          <pre className="min-w-0 whitespace-pre-wrap text-xs leading-relaxed text-fg [overflow-wrap:anywhere]">
            {usage}
          </pre>
          <CopyButton text={usage} label="Copy usage" />
        </div>
      </div>
    </details>
  );
}

export default function DemoSource({
  previewKey,
  request,
}: {
  previewKey: string;
  request?: CodeRequest;
}) {
  const portable = entryById.get(previewKey)?.tags.includes("project-zip");
  const [project, setProject] = useState<ProjectSource | null>();
  useEffect(() => {
    if (!portable) return;
    let active = true;
    import("@/lib/project-archive")
      .then((m) => m.projectSource(previewKey))
      .then((value) => {
        if (active) setProject(value);
      })
      .catch(() => {
        if (active) setProject(null);
      });
    return () => {
      active = false;
    };
  }, [portable, previewKey]);
  const folder = "../showcase/" + previewKey.replace("-", "/") + "/";
  const paths = Object.keys(files)
    .filter((path) => path.startsWith(folder))
    .sort();
  if (previewKey.startsWith("itshover-")) {
    const icons = "../showcase/itshover/_icons/";
    paths.push(icons + previewKey.slice("itshover-".length) + ".tsx", icons + "types.ts");
  }
  const [choice, setChoice] = useState("");
  if (portable && project === undefined) return <RouteFallback />;
  const standalone = Object.keys(project?.snippets ?? {});
  const linked =
    request && [...standalone, ...paths].find((path) => fileKey(path) === request.file);
  const selected =
    choice ||
    linked ||
    standalone[0] ||
    (previewKey.startsWith("itshover-")
      ? paths[1]
      : paths.includes(folder + "interactive.tsx")
        ? folder + "interactive.tsx"
        : folder + "preview.tsx");
  const code =
    project && Object.hasOwn(project.snippets, selected) ? project.snippets[selected] : undefined;
  if (!code && (!paths.includes(selected) || !Object.hasOwn(files, selected)))
    return <p className="p-6 text-sm">No demo file available. Open the component at its source.</p>;
  const props = {
    path: selected,
    previewKey,
    requestedLines: linked === selected ? request?.lines : undefined,
  };
  const css = selected.endsWith(".css");
  function options(list: string[]) {
    return list.map((path) => (
      <option key={path} value={path}>
        {path.split("/").at(-1)}
      </option>
    ));
  }
  return (
    <div>
      {request && !linked && !choice && (
        <p role="alert" className="px-4 pt-3 text-xs text-warning-text">
          This file isn’t available. Showing the default demo file.
        </p>
      )}
      {portable && project === null && (
        <p role="alert" className="px-4 pt-3 text-xs text-warning-text">
          Couldn’t load the standalone example. Showing local files. Reopen Demo code to retry.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <Select
          aria-label="Demo file"
          className="min-w-0 max-w-full font-mono text-xs"
          value={selected}
          onChange={(e) => setChoice(e.target.value)}
        >
          {project ? (
            <>
              <optgroup label="Standalone">{options(standalone)}</optgroup>
              <optgroup label="Local preview">{options(paths)}</optgroup>
            </>
          ) : (
            options(paths)
          )}
        </Select>
        <p className="flex-1 basis-60 text-xs leading-relaxed text-muted-fg">
          {code
            ? css
              ? "Standalone CSS. Apply the class in the first line to your element."
              : "Standalone TSX from the project ZIP. Uses the original settings."
            : Object.hasOwn(demoSamples, previewKey)
              ? "The preview uses local artwork if sample images fail to load. These files keep the original URLs."
              : "Local demo files may import shared styles and utilities. Use the install command for your project."}
        </p>
      </div>
      {code && project && !css && (
        <Setup install={project.install} path={selected} styles={project.styles} />
      )}
      {code ? (
        <FileViewer key={selected} {...props} code={code} />
      ) : (
        <SourceFile key={selected} {...props} />
      )}
    </div>
  );
}
