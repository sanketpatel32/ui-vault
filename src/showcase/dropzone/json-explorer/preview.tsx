// UI Vault example · react-dropzone 20.1.1 (MIT) · 2026-12-28
// https://github.com/react-dropzone/react-dropzone
"use client";
import { useRef, useState } from "react";
import { useDropzone } from "react-dropzone";

const sample = {
  title: "Spring collection",
  featured: true,
  items: [
    { name: "Notebook", price: 18 },
    { name: "Pen", price: 4 },
  ],
  shipping: { days: 3, free: true },
};
type Node = { key: string; value: unknown };

function describe(value: unknown) {
  if (Array.isArray(value)) return "Array (" + value.length + ")";
  if (value !== null && typeof value === "object")
    return "Object (" + Object.keys(value).length + ")";
  return JSON.stringify(value);
}

export default function JsonExplorer() {
  const [nodes, setNodes] = useState<Node[]>([{ key: "Sample", value: sample }]);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(30);
  const [message, setMessage] = useState("");
  const request = useRef(0);
  const pathField = useRef<HTMLTextAreaElement>(null);
  const [copy, setCopy] = useState("");
  async function copyPath() {
    try {
      await navigator.clipboard.writeText(path);
      setCopy("Copied");
    } catch {
      pathField.current?.select();
      setCopy("Copy the selected path");
    }
  }
  function visit(next: Node[]) {
    setCopy("");
    setNodes(next);
    requestAnimationFrame(() => {
      pathField.current?.focus();
      pathField.current?.select();
    });
    setSearch("");
    setLimit(30);
  }
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/json": [".json"] },
    maxSize: 1024 * 1024,
    multiple: false,
    async onDrop(files, rejected) {
      const id = ++request.current;
      if (!files[0] || rejected.length) {
        setMessage("Choose one JSON file up to 1 MB.");
        return;
      }
      const file = files[0];
      setMessage("Reading file…");
      try {
        const text = await file.text();
        if (request.current !== id) return;
        visit([{ key: file.name, value: JSON.parse(text.replace(/^\uFEFF/, "")) }]);
        setMessage("");
      } catch {
        if (request.current === id)
          setMessage("Couldn’t read the JSON. Check its syntax and try again.");
      }
    },
    onError() {
      request.current++;
      setMessage("Couldn’t open this file. Try another one.");
    },
  });

  const current = nodes[nodes.length - 1].value;
  const path =
    "data" +
    nodes
      .slice(1)
      .map(({ key }, i) => "[" + (Array.isArray(nodes[i].value) ? key : JSON.stringify(key)) + "]")
      .join("");
  const entries = current !== null && typeof current === "object" ? Object.entries(current) : null;
  const rows = entries?.filter(([key]) => key.toLowerCase().includes(search.toLowerCase()));
  return (
    <section className="w-full max-w-lg space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">JSON explorer</h2>
        <button
          type="button"
          disabled={nodes.length === 1 && nodes[0].value === sample && !message}
          className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
          onClick={() => {
            request.current++;
            visit([{ key: "Sample", value: sample }]);
            setMessage("");
          }}
        >
          Reset sample
        </button>
      </header>
      <div
        {...getRootProps({ role: "button", "aria-label": "Choose JSON file" })}
        data-active={isDragActive}
        className="flex min-h-12 cursor-pointer flex-wrap items-center justify-center gap-2 rounded-xl border border-dashed border-teal-500 bg-teal-50 p-3 text-center text-xs font-medium text-teal-800 data-[active=true]:bg-teal-100 dark:bg-teal-950 dark:text-teal-200 dark:data-[active=true]:bg-teal-900"
      >
        <input {...getInputProps()} />
        {isDragActive ? "Drop to inspect" : "Choose or drop JSON · 1 MB max"}
      </div>
      {message && (
        <p role="status" className="text-xs">
          {message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {nodes.length > 1 && (
          <button
            type="button"
            className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
            onClick={() => visit(nodes.slice(0, -1))}
          >
            Back
          </button>
        )}
        <span className="min-w-0 flex-1 truncate text-xs text-zinc-600 dark:text-zinc-300">
          {nodes[0].key}
        </span>
        <button
          type="button"
          className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
          onClick={copyPath}
        >
          Copy path
        </button>
        {copy && (
          <span role="status" className="text-xs">
            {copy}
          </span>
        )}
      </div>
      <textarea
        readOnly
        ref={pathField}
        aria-label="JavaScript path"
        value={path}
        rows={path.length > 22 ? 2 : 1}
        onFocus={(e) => e.target.select()}
        className="block w-full resize-y rounded-lg border border-zinc-200 bg-transparent px-2 py-2 font-mono text-sm dark:border-zinc-700"
      />
      {rows ? (
        <>
          <input
            type="search"
            placeholder="Filter keys"
            aria-label="Filter JSON keys"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setLimit(30);
            }}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-transparent px-2 text-base sm:text-sm dark:border-zinc-700"
          />
          {!rows.length && (
            <p role="status" className="text-xs">
              {search ? "No matching keys." : "No entries."}
            </p>
          )}
          <ul className="max-h-48 divide-y divide-zinc-200 overflow-auto overscroll-contain dark:divide-zinc-700">
            {rows.slice(0, limit).map(([key, value]) => (
              <li key={key}>
                <button
                  type="button"
                  className="grid min-h-10 w-full cursor-pointer grid-cols-[2fr_3fr_auto] items-center gap-2 px-1 text-left font-mono text-xs"
                  onClick={() => visit([...nodes, { key, value }])}
                >
                  <span className="truncate font-medium">{key || '""'}</span>
                  <span className="truncate text-right text-teal-700 dark:text-teal-300">
                    {describe(value)}
                  </span>
                  <span aria-hidden="true">›</span>
                </button>
              </li>
            ))}
          </ul>
          {limit < rows.length && (
            <button
              type="button"
              className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
              onClick={() => setLimit(limit + 30)}
            >
              Show more ({rows.length - limit} left)
            </button>
          )}
        </>
      ) : (
        <pre
          tabIndex={0}
          className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-zinc-100 p-3 font-mono text-sm [overflow-wrap:anywhere] dark:bg-zinc-800"
        >
          {describe(current)}
        </pre>
      )}
    </section>
  );
}
