import { useEffect, useState } from "react";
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
  return (
    <div className="relative">
      <pre
        tabIndex={0}
        className="h-[360px] overflow-auto overscroll-contain whitespace-pre-wrap [overflow-wrap:anywhere] bg-bg p-5 pr-14 text-[.8125rem] leading-relaxed"
      >
        <code>{code}</code>
      </pre>
      <CopyButton
        className="absolute top-2 right-3 border border-border bg-panel"
        label="Copy file"
        text={code}
      />
    </div>
  );
}

export default function DemoSource({ previewKey }: { previewKey: string }) {
  const folder = "../showcase/" + previewKey.replace("-", "/") + "/";
  const paths = Object.keys(files)
    .filter((path) => path.startsWith(folder))
    .sort();
  const [selected, setSelected] = useState(folder + "preview.tsx");
  if (!paths.includes(selected))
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
              {path.slice(folder.length)}
            </option>
          ))}
        </Select>
        <p className="flex-1 basis-60 text-xs leading-relaxed text-muted-fg">
          Local demo files may import shared styles and utilities. Use the install command for your
          project.
        </p>
      </div>
      <SourceFile key={selected} path={selected} />
    </div>
  );
}
