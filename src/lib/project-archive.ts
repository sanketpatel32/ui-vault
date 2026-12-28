import type { SplitLayout } from "@/components/split-view";
import { formatInstall, type PackageManager } from "./install";
import { componentName, componentImports, installLine, projectManifest } from "./project-packages";
import { entryById, sourceById } from "./registry";
import { exportChart, exportTable, type ChartSpec, type TableSpec } from "./chart-studio";
import { amicroProject, type AmicroSettings } from "./amicro-project";
import { entranceProject, type Entrance, type EntranceSettings } from "./entrance";
import { loadingContent, loadingDemo } from "./loading-export";
import { isAmicroLoader, type Timing } from "./loading-lab";
import { loadingExample, type IndicatorSettings } from "./loading-code";
import type { EntrySummary } from "@/data";

const templates = import.meta.glob<string>(
  "../showcase/{baseui,radix,recharts,headlessui,tanstack,embla,skullet,daypicker,panels,streamdown,numberflow,dropzone,sonner,dndkit,kokonutui}/*/preview.tsx",
  {
    query: "?raw",
    import: "default",
  },
);

const effects = import.meta.glob<string>("../showcase/amicro/*/effect.tsx", {
  query: "?raw",
  import: "default",
});

// Keep the downloaded TSX independent of this site's path aliases. Include
// the upstream notice inside each file so it travels with individual copies.
async function kokonutSource(id: string, preview: string) {
  const [{ default: license }, { default: utils }] = await Promise.all([
    import("../showcase/kokonutui/LICENSE?raw"),
    import("./utils.ts?raw"),
  ]);
  let source = preview;
  if (id === "kokonutui-ai-model-selector") {
    const { default: selector } =
      await import("../showcase/kokonutui/ai-model-selector/model-selector.tsx?raw");
    source = preview.replace('import ModelSelector from "./model-selector";', () =>
      selector
        .replace("export default function AIModelSelector(", "function ModelSelector(")
        .trim(),
    );
  }
  // Currency formatting in the booking examples needs this declaration
  // even when pasted into an existing project targeting ES2022.
  const lib = source.includes("trailingZeroDisplay") ? '/// <reference lib="es2023.intl" />\n' : "";
  return (
    lib +
    "/*\n" +
    license.trim() +
    "\n*/\n" +
    source.replace('import { cn } from "@/lib/utils";', () =>
      utils.trim().replace("export function cn(", "function cn("),
    )
  );
}

function isEntrance(item: EntrySummary) {
  return item.source === "amicro" && item.sourceCategory === "Entrance";
}

function exampleLicense(item: EntrySummary) {
  return item.source === "streamdown" ? "Apache-2.0" : item.license.toUpperCase();
}

function streamStyles(dependencies: Record<string, string>) {
  if (!dependencies.streamdown) return "";
  const deps = Object.keys(dependencies);
  return (
    deps
      .filter((name) => name === "streamdown" || name.startsWith("@streamdown/"))
      .map((name) => '@source "../node_modules/' + name + '/dist/*.js";')
      .join("\n") +
    `
@theme inline {
  --color-background: light-dark(#fff, #18181b);
  --color-foreground: light-dark(#18181b, #fafafa);
  --color-muted: light-dark(#f4f4f5, #27272a);
  --color-muted-foreground: light-dark(#52525b, #d4d4d8);
  --color-primary: light-dark(#0f766e, #5eead4);
  --color-primary-foreground: light-dark(#fff, #0f172a);
  --color-secondary: light-dark(#e4e4e7, #3f3f46);
  --color-secondary-foreground: light-dark(#18181b, #fafafa);
  --color-border: light-dark(#e4e4e7, #3f3f46);
}
`
  );
}

function json(value: unknown) {
  return JSON.stringify(value, null, 2) + "\n";
}

const pageSize = 6;
function groupName(i: number) {
  return "group-" + (Math.floor(i / pageSize) + 1);
}

const toastImport = 'import { Toaster } from "sonner";';
const toastHost = '<Toaster id="examples" position="bottom-center" richColors closeButton />';
function sharesToasts(items: EntrySummary[]) {
  return items.filter((item) => item.source === "sonner").length > 1;
}

function app(items: EntrySummary[], split?: SplitLayout) {
  const shared = sharesToasts(items);
  const root = shared ? "<><App />" + toastHost + "</>" : "<App />";
  const toastAdapter = shared
    ? `${toastImport}

function withToaster(Demo: React.ComponentType<{toasterId?:string}>) {
  return function NotificationExample() { return <Demo toasterId="examples" />; };
}
`
    : "";
  const gallery = items.length > pageSize;
  const imports = gallery
    ? ""
    : items
        .map((item, i) => "import Example" + i + ' from "./examples/' + item.id + '";')
        .join("\n");
  const list = items
    .map((item, i) => {
      const title = JSON.stringify(item.name + " · " + sourceById.get(item.source)!.name);
      const demo = gallery
        ? 'lazy(() => import("./' +
          groupName(i) +
          '").then(group => ({ default: group.Example' +
          i +
          " })))"
        : "Example" + i;
      const render = shared && item.source === "sonner" ? "withToaster(" + demo + ")" : demo;
      return "  { title: " + title + ", Demo: " + render + " },";
    })
    .join("\n");
  if (split)
    return `import { ${gallery ? "lazy, " : ""}Suspense, useState } from "react";
import {createRoot} from "react-dom/client";
import {SplitView, type SplitLayout} from "./SplitView";
import "./styles.css";
${imports}
${toastAdapter}
const examples = [
${list}
];
const initial: SplitLayout = ${json(split).trim()};

function App(){
  const [dark,setDark]=useState(document.documentElement.classList.contains("dark"));
  const [layout,setLayout]=useState({...initial,stacked:initial.stacked||window.innerWidth<720});
  return <main className="mx-auto max-w-[90rem] p-3 sm:p-6">
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold tracking-tight">Split workspace</h1>
      <button type="button" className="cursor-pointer rounded-lg border border-zinc-500 px-3 py-2 text-sm" onClick={()=>setDark(document.documentElement.classList.toggle("dark"))}>{dark?"Light mode":"Dark mode"}</button>
    </header>
    <SplitView titles={examples.map(item=>item.title)} layout={layout} setLayout={setLayout}
      renderExample={index=>{
        const Demo=examples[index].Demo;
        return <div className="flex min-h-full min-w-0 items-center justify-center p-3">
          <Suspense fallback={<p role="status">Loading example…</p>}><Demo/></Suspense>
        </div>
      }}/>
  </main>;
}

createRoot(document.getElementById("root")!).render(${root});
`;
  return `import { ${gallery ? "lazy, Suspense, " : ""}useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
${imports}
${toastAdapter}
const examples = [
${list}
];

function App() {
  const [dark, setDark] = useState(document.documentElement.classList.contains("dark"));
${
  gallery
    ? `  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(${pageSize});
  const terms = query.toLowerCase().trim().split(/\\s+/);
  const matches = examples.filter(({ title }) => terms.every(term => title.toLowerCase().includes(term)));
  const visible = matches.slice(0, limit);
`
    : ""
}
  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight">Component playground</h1>
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded-lg border border-zinc-500 px-3 py-2 text-sm"
          onClick={() => setDark(document.documentElement.classList.toggle("dark"))}
        >
          {dark ? "Light mode" : "Dark mode"}
        </button>
      </header>
${
  gallery
    ? `      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          aria-label="Search examples"
          placeholder="Search components or libraries"
          className="h-11 w-full max-w-sm rounded-lg border border-zinc-500 bg-transparent px-3"
          onChange={event => { setQuery(event.target.value); setLimit(${pageSize}); }}
        />
        <span role="status" className="text-sm">
          {matches.length ? visible.length + " of " + matches.length + " shown" : "No matching examples"}
        </span>
        {query && (
          <button className="cursor-pointer py-2 text-sm underline" onClick={() => { setQuery(""); setLimit(${pageSize}); }}>
            Clear search
          </button>
        )}
      </div>
`
    : ""
}      <div className="${items.length === 1 ? "mx-auto max-w-2xl" : "grid gap-6 md:grid-cols-2"}">
        {${gallery ? "visible" : "examples"}.map(({ title, Demo }) => (
          <section key={title} className="min-w-0">
            <h2 className="mb-2 text-sm font-medium">{title}</h2>
            <div className="flex min-h-80 items-center justify-center rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              ${
                gallery
                  ? `<Suspense fallback={<p role="status">Loading example…</p>}>
                <Demo />
              </Suspense>`
                  : "<Demo />"
              }
            </div>
          </section>
        ))}
      </div>
${
  gallery
    ? `      {visible.length < matches.length && (
        <button
          type="button"
          className="mx-auto mt-6 block cursor-pointer rounded-lg border border-zinc-500 px-4 py-2"
          onClick={() => setLimit(value => value + ${pageSize})}
        >
          Show {Math.min(${pageSize}, matches.length - visible.length)} more
        </button>
      )}
`
    : ""
}    </main>
  );
}

createRoot(document.getElementById("root")!).render(${root});
`;
}

export async function projectFiles(
  ids: string[],
  theme: "light" | "dark",
  settings?:
    | ChartSpec
    | TableSpec
    | Timing
    | IndicatorSettings
    | EntranceSettings
    | AmicroSettings
    | { split: SplitLayout },
) {
  const split = settings && "split" in settings ? settings.split : undefined;
  const loader = settings && "loaderScale" in settings ? settings : undefined;
  const entrance = settings && "duration" in settings && "delay" in settings ? settings : undefined;
  const indicator = settings && "indicator" in settings ? settings : undefined;
  const table = settings && "rows" in settings ? settings : undefined;
  const chart = settings && "data" in settings ? settings : undefined;
  const timing = settings && "request" in settings ? settings : undefined;
  if (!ids.length) throw Error("Select at least one component");
  const items = [...new Set(ids)].map((id) => {
    const item = entryById.get(id);
    if (!item?.previewKey || !item.tags.includes("project-zip") || !/^[a-z0-9-]+$/.test(id))
      throw Error("Unsupported component");
    return item;
  });
  if (loader && (items.length !== 1 || !isAmicroLoader(items[0])))
    throw Error("Choose one Amicro loader");
  if (entrance && (items.length !== 1 || !isEntrance(items[0])))
    throw Error("Choose a single entrance");
  if (indicator && (items.length !== 1 || !["loadingdev", "genloaders"].includes(items[0].source)))
    throw Error("Choose one indicator");
  if (chart && (items.length !== 1 || items[0].source !== "recharts"))
    throw Error("Choose a single chart");
  if (table && (items.length !== 1 || items[0].id !== "tanstack-data-table"))
    throw Error("Choose one data table");
  if (timing && items.length !== 1) throw Error("Choose a single indicator");
  if (split) {
    const { first, second, stacked, percent } = split;
    if (
      !Number.isInteger(first) ||
      !Number.isInteger(second) ||
      !items[first] ||
      !items[second] ||
      first === second ||
      typeof stacked !== "boolean" ||
      !Number.isInteger(percent) ||
      percent < 20 ||
      percent > 80
    )
      throw Error("Invalid workspace selection");
  }
  const files: Record<string, string> = {
    "package.json": json(projectManifest(items, !!split)),
    "tsconfig.json": json({
      compilerOptions: {
        target: "ES2022",
        module: "ESNext",
        moduleResolution: "Bundler",
        jsx: "react-jsx",
        types: ["vite/client"],
        strict: true,
        skipLibCheck: true,
        noEmit: true,
      },
      include: ["src"],
    }),
    "vite.config.ts": `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
`,
    "index.html": `<!doctype html>
<html lang="en"${theme === "dark" ? ' class="dark"' : ""}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Component playground</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    "src/styles.css": `@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
:root { color-scheme: light; }
:root.dark { color-scheme: dark; }
body { color: light-dark(#18181b, #fafafa); background: light-dark(#fafafa, #18181b); }
`,
    "src/main.tsx": app(items, split),
    ".gitignore": "node_modules/\ndist/\n.env*\n",
    "README.md": [
      "# Component playground",
      "",
      "Use Node.js 22.12 or later. Run `npm install` and then `npm run dev` from this folder.",
      "Run `npm run build` to type-check and build the site.",
      "",
      "Edit the layout in `src/main.tsx` or copy individual examples from `src/examples/`.",
      "",
      "## Sources",
      "",
      "UI Vault examples include library references and applicable attribution in the source files.",
      ...(items.some(isEntrance)
        ? [
            "",
            "Amicro effects include the MIT source in the TSX file. For the standalone CSS variant, use the corresponding file in `src/effects/` and follow the class name in its first line.",
            "",
          ]
        : []),
      ...items.map(
        (item) =>
          "- " +
          item.name +
          " · " +
          sourceById.get(item.source)!.name +
          " · " +
          exampleLicense(item) +
          " · src/examples/" +
          item.id +
          ".tsx",
      ),
      "",
    ].join("\n"),
  };
  if (items.some((item) => item.source === "streamdown")) {
    files["src/styles.css"] += streamStyles(JSON.parse(files["package.json"]).dependencies);
    files["README.md"] +=
      "\n## Streamdown\n\nKeep the @source directives from `src/styles.css` when copying the example. Streamdown and its plugins use Apache-2.0. See https://github.com/vercel/streamdown for documentation.\n";
  }
  if (split) {
    files["src/SplitView.tsx"] = (await import("@/components/split-view.tsx?raw")).default;
    files["README.md"] +=
      "\n## Split workspace\n\nUse the dropdowns to switch examples. Drag the divider or focus it and press the arrow keys. On narrow screens, the workspace opens stacked. Edit the initial panes and ratio in `src/main.tsx`. The layout uses react-resizable-panels (MIT).\n";
  }
  if (timing) {
    files["src/LoadingContent.tsx"] = loadingContent(
      items[0].id,
      timing,
      isAmicroLoader(items[0]) ? await amicroProject(items[0].id, "lab") : undefined,
    );
    files["README.md"] +=
      "\n## Loading timing\n\nCopy `src/LoadingContent.tsx` into your app. Use `<LoadingContent pending={isFetching}>{results}</LoadingContent>`. Only this demo simulates a network request.\n";
  }
  // Group examples as displayed. A separate dynamic import for each demo
  // generates dozens of tiny shared chunks even on the first screen.
  if (items.length > pageSize) {
    items.forEach((item, i) => {
      const file = "src/" + groupName(i) + ".ts";
      files[file] =
        (files[file] ?? "") +
        "export { default as Example" +
        i +
        ' } from "./examples/' +
        item.id +
        '";\n';
    });
  }
  await Promise.all(
    items.map(async (item) => {
      const path = "src/examples/" + item.id + ".tsx";
      if (isAmicroLoader(item)) {
        files[path] = timing ? loadingDemo(timing.request) : await amicroProject(item.id, loader);
        return;
      }
      if (isEntrance(item)) {
        const slug = item.id.slice("amicro-".length) as Entrance;
        const load = effects["../showcase/amicro/" + slug + "/effect.tsx"];
        if (!load) throw Error("Missing effect");
        const { css, tsx } = entranceProject(slug, await load(), entrance);
        files[path] = tsx;
        files["src/effects/" + slug + ".css"] = css;
        return;
      }
      if (item.source === "loadingdev" || item.source === "genloaders") {
        files[path] = timing ? loadingDemo(timing.request) : loadingExample(item.id, indicator);
        return;
      }
      const load = templates["../showcase/" + item.id.replace("-", "/") + "/preview.tsx"];
      if (!load) throw Error("Missing project file");
      const source = await load();
      if (item.source === "kokonutui") {
        files[path] = await kokonutSource(item.id, source);
        return;
      }
      if (item.source === "dndkit") {
        const shared = await import("../showcase/dndkit/reorder-list.tsx?raw");
        files[path] = source.replace('import { ReorderList } from "../reorder-list";', () =>
          shared.default.trim(),
        );
        return;
      }
      files[path] = chart
        ? exportChart(source, chart)
        : table
          ? exportTable(source, table)
          : source;
    }),
  );
  return files;
}

// Use the same generated example files and dependencies as a default project ZIP.
export async function projectSource(id: string) {
  const files = await projectFiles([id], "light");
  const { dependencies } = JSON.parse(files["package.json"]) as {
    dependencies: Record<string, string>;
  };
  const install = installLine(dependencies);
  const snippets = Object.fromEntries(
    Object.entries(files).filter(
      ([path]) => path.startsWith("src/examples/") || path.startsWith("src/effects/"),
    ),
  );
  return { snippets, install, styles: streamStyles(dependencies) };
}

// Use the same files as Demo code without bringing the starter's app shell into an existing app.
export async function componentArchive(ids: string[], manager: PackageManager = "original") {
  const files = await projectFiles(ids, "light");
  // projectFiles validates all IDs before any paths are constructed.
  const items = [...new Set(ids)].map((id) => entryById.get(id)!);
  const result: Record<string, string> = {};
  for (const [path, text] of Object.entries(files)) {
    if (path.startsWith("src/examples/"))
      result["ui-vault/" + path.slice("src/examples/".length)] = text;
    if (path.startsWith("src/effects/")) result["ui-vault/" + path.slice(4)] = text;
  }
  const { dependencies } = projectManifest(items);
  const styles = streamStyles(dependencies);
  const sample = items.length > pageSize ? items.slice(0, 1) : items;
  const shared = sharesToasts(sample);
  result["ui-vault/README.md"] = [
    "# UI Vault components",
    "",
    "Copy the `ui-vault` folder into `src` in a React 19 project with TypeScript and Tailwind CSS 4. If this folder already exists, merge files individually to keep your edits.",
    "",
    "## Packages",
    "",
    "These are all example dependencies at the versions tested by UI Vault. Skip packages your app already declares and check version differences before installing.",
    "",
    "```sh",
    formatInstall(installLine(dependencies), manager),
    "```",
    "",
    ...(styles
      ? [
          "## Streamdown styles",
          "",
          "Add the following to `src/styles.css` after the Tailwind import. If your theme already defines these colors, keep your own.",
          "",
          "```css",
          styles.trimEnd(),
          "```",
          "",
        ]
      : []),
    ...(items.some(isEntrance)
      ? [
          "Optional Amicro styles are in `effects/`. Use the class in the first line of each CSS file for the CSS-only version.",
          "",
        ]
      : []),
    "## Usage",
    "",
    "In `src/App.tsx`, keep the imports you need. Each example is a standalone default export.",
    "",
    "```tsx",
    ...(shared ? [toastImport] : []),
    componentImports(sample),
    "",
    "export default function App() {",
    "  return (",
    '    <div className="grid w-full min-w-0 justify-items-center gap-6 p-4">',
    ...(shared ? ["      " + toastHost] : []),
    ...sample.map(
      (item) =>
        "      <" +
        componentName(item.id) +
        (shared && item.source === "sonner" ? ' toasterId="examples"' : "") +
        " />",
    ),
    "    </div>",
    "  );",
    "}",
    "```",
    "",
    ...(sample.length !== items.length
      ? [
          "## All imports",
          "",
          "The example above mounts only the first component. Add imports as needed.",
          "",
          "```tsx",
          componentImports(items),
          "```",
          "",
        ]
      : []),
    "## Sources",
    "",
    ...items.map(
      (item) =>
        "- `" +
        item.id +
        ".tsx` · " +
        sourceById.get(item.source)!.name +
        " · " +
        exampleLicense(item),
    ),
    "",
  ].join("\n");
  return zipProject(result);
}

export async function projectArchive(...options: Parameters<typeof projectFiles>) {
  return zipProject(await projectFiles(...options));
}

export async function galleryArchive(
  spec: import("./gallery").GallerySpec,
  theme: "light" | "dark",
) {
  const { galleryAssets, gallerySource } = await import("./gallery");
  const files = await projectFiles(["embla-thumbnail-gallery"], theme);
  const path = "src/examples/embla-thumbnail-gallery.tsx";
  const { assets, settings } = galleryAssets(spec);
  files[path] = gallerySource(files[path], settings);
  files["README.md"] +=
    "\n## Gallery\n\nEdit captions and alt text in `" +
    path +
    "`. Imported photos live in `public/gallery/`. The sample illustrations use embedded SVGs.\n";
  return zipProject({ ...files, ...assets });
}

async function zipProject(files: Record<string, string | Uint8Array>) {
  const { strToU8, zipSync } = await import("fflate");
  const zip = zipSync(
    Object.fromEntries(
      Object.entries(files).map(([key, value]) => [
        key,
        typeof value === "string" ? strToU8(value) : value,
      ]),
    ),
  );
  return new Blob([new Uint8Array(zip)], { type: "application/zip" });
}
