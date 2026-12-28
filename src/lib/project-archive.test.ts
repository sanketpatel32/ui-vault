import { strFromU8, unzipSync } from "fflate";
import { expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { componentName, projectManifest, projectPackages, installLine } from "./project-packages";
import { componentArchive, projectArchive, projectFiles, projectSource } from "./project-archive";

test("package inspector matches both ZIP layouts and only installs shared packages once", async () => {
  const ids = ["radix-switch", "radix-tabs", "streamdown-math", "streamdown-code"];
  const items = ids.map((id) => entries.find((item) => item.id === id)!);
  for (const split of [false, true]) {
    const files = await projectFiles(
      ids,
      "dark",
      split ? { split: { first: 0, second: 1, percent: 50, stacked: false } } : undefined,
    );
    const manifest = projectManifest(items, split);
    expect(JSON.stringify(manifest, null, 2) + "\n").toBe(files["package.json"]);
    const deps = projectPackages(items, split);
    expect(Object.keys(deps)).toEqual([
      "radix-ui",
      "streamdown",
      "@streamdown/math",
      "katex",
      "@streamdown/code",
      ...(split ? ["react-resizable-panels"] : []),
    ]);
    expect(installLine(deps)).toBe(installLine(manifest.dependencies));
    expect(installLine(deps).split(" radix-ui@")).toHaveLength(2);
  }
  expect(installLine({})).toBe("");
});

test("components ZIP puts portable files in one folder and keeps guides and imports consistent", async () => {
  const ids = ["streamdown-math", "amicro-fade-in", "numberflow-timer", "streamdown-math"];
  const bundle = unzipSync(
    new Uint8Array(await (await componentArchive(ids, "pnpm")).arrayBuffer()),
  );
  const guide = strFromU8(bundle["ui-vault/README.md"]);
  expect(Object.keys(bundle).sort()).toEqual([
    "ui-vault/README.md",
    "ui-vault/amicro-fade-in.tsx",
    "ui-vault/effects/fade-in.css",
    "ui-vault/numberflow-timer.tsx",
    "ui-vault/streamdown-math.tsx",
  ]);
  expect(guide).toContain("pnpm add streamdown@");
  expect(guide).toContain("node_modules/@streamdown/math/dist/*.js");
  expect(guide).toContain("Apache-2.0");
  expect(guide).toContain('import NumberflowTimer from "./ui-vault/numberflow-timer";');
  for (const id of new Set(ids)) {
    const source = await projectSource(id);
    expect(strFromU8(bundle["ui-vault/" + id + ".tsx"])).toBe(
      source.snippets["src/examples/" + id + ".tsx"],
    );
  }
  const names = entries
    .filter((item) => item.tags.includes("project-zip"))
    .map((item) => componentName(item.id));
  expect(new Set(names).size).toBe(names.length);
  expect(names.every((n) => /^[A-Z][A-Za-z0-9]*$/.test(n))).toBe(true);
  const radix = entries.filter((item) => item.source === "radix");
  const many = unzipSync(
    new Uint8Array(await (await componentArchive(radix.map((item) => item.id))).arrayBuffer()),
  );
  const readme = strFromU8(many["ui-vault/README.md"]);
  const [usage, all] = readme.split("## All imports");
  expect(usage.match(/import Radix/g)).toHaveLength(1);
  expect(all.match(/import Radix/g)).toHaveLength(radix.length);
  await expect(componentArchive(["../../outside"])).rejects.toThrow();
});

test("every project-ready entry resolves to a self-contained React example", async () => {
  const items = entries.filter((e) => e.tags.includes("project-zip"));
  const files = await projectFiles(
    items.map((e) => e.id),
    "light",
  );
  expect(items.length).toBeGreaterThanOrEqual(51);
  expect(files["src/main.tsx"]).toContain("lazy(() => import(");
  expect(files["src/main.tsx"]).toContain("matches.slice(0, limit)");
  expect(files["src/main.tsx"]).toContain("Search components or libraries");
  for (const [i, { id }] of items.entries()) {
    const code = files["src/examples/" + id + ".tsx"];
    expect(code).toContain("export default");
    expect(code).not.toMatch(/from ["'](?:@\/|\.)/);
    const group = "group-" + (Math.floor(i / 6) + 1);
    expect(files["src/main.tsx"]).toContain('import("./' + group + '")');
    expect(files["src/" + group + ".ts"]).toContain(
      "Example" + i + ' } from "./examples/' + id + '"',
    );
  }
});

test("every portable demo shows its ZIP source and pinned runtime libraries without the app shell", async () => {
  for (const entry of entries.filter((e) => e.tags.includes("project-zip"))) {
    expect(entry.previewKey).toBe(entry.id);
    const { install, snippets } = await projectSource(entry.id);
    const path = "src/examples/" + entry.id + ".tsx";
    expect(snippets[path]).toContain("export default");
    expect(install).toMatch(/^npm install (?:\S+@\d+\.\d+\.\d+)(?: \S+@\d+\.\d+\.\d+)*$/);
    expect(install).not.toMatch(/ react(?:-dom)?@/);
    expect(Object.keys(snippets)).toHaveLength(
      entry.source === "amicro" && entry.sourceCategory === "Entrance" ? 2 : 1,
    );
    if (entry.source === "amicro" && entry.sourceCategory === "Entrance")
      expect(snippets["src/effects/" + entry.id.slice(7) + ".css"]).toContain(
        "prefers-reduced-motion",
      );
  }
  const chart = await projectSource("recharts-line-chart");
  expect(chart.styles).toBe("");
  expect(chart.install).toMatch(/recharts@.+ react-is@/);
  await expect(projectSource("shadcn-button")).rejects.toThrow();
});

test("Kokonut UI demos keep their MIT notice, inline dependencies and model selector in both ZIPs", async () => {
  const items = entries.filter((e) => e.source === "kokonutui" && !!e.previewKey);
  const ids = items.map((e) => e.id);
  expect(ids.length).toBeGreaterThan(0);
  const files = await projectFiles(ids, "light");
  const zip = unzipSync(new Uint8Array(await (await componentArchive(ids)).arrayBuffer()));
  for (const item of items) {
    const code = files["src/examples/" + item.id + ".tsx"];
    expect(strFromU8(zip["ui-vault/" + item.id + ".tsx"])).toBe(code);
    expect(code).toContain("Copyright (c) 2025 kokonutUI");
    expect(code).toContain("Permission is hereby granted");
    if (code.includes("trailingZeroDisplay"))
      expect(code.startsWith('/// <reference lib="es2023.intl" />')).toBe(true);
    expect(code).toContain("function cn(");
    expect(code).toContain("motion/react");
    expect(Boolean(projectPackages([item])["lucide-react"])).toBe(code.includes("lucide-react"));
    expect(code.match(/export default function/g)).toHaveLength(1);
  }
  const selector = files["src/examples/kokonutui-ai-model-selector.tsx"];
  expect(selector).toContain("function ModelSelector(");
  expect(selector).toContain("<ModelSelector defaultOpen");
});

test("dnd kit exports include the keyboard-enabled sortable list in every standalone file", async () => {
  const ids = entries.filter((item) => item.source === "dndkit").map((item) => item.id);
  expect(ids).toHaveLength(3);
  const files = await projectFiles(ids, "light");
  expect(JSON.parse(files["package.json"]).dependencies).toMatchObject({
    "@dnd-kit/core": "6.3.1",
    "@dnd-kit/sortable": "10.0.0",
    "@dnd-kit/utilities": "3.2.2",
  });
  for (const id of ids) {
    const code = files["src/examples/" + id + ".tsx"];
    expect(code).toContain("export function ReorderList");
    expect(code).toContain("sortableKeyboardCoordinates");
    expect(code).toContain("motion-reduce:");
    expect(code).not.toContain("../reorder-list");
  }
});

test("Sonner examples share the pinned package and isolate notifications by toaster ID", async () => {
  const ids = entries.filter((item) => item.source === "sonner").map((item) => item.id);
  expect(ids).toHaveLength(3);
  const files = await projectFiles(ids, "dark");
  expect(JSON.parse(files["package.json"]).dependencies.sonner).toBe("2.0.8");
  expect(files["src/main.tsx"]).toContain('<Toaster id="examples"');
  expect(files["src/main.tsx"].match(/Demo: withToaster/g)).toHaveLength(3);
  const solo = await projectFiles([ids[0]], "dark");
  expect(solo["src/main.tsx"]).not.toContain("Toaster");
  for (const id of ids) {
    const code = files["src/examples/" + id + ".tsx"];
    expect(code).toContain('from "sonner"');
    expect(code).toContain("id={channel}");
    expect(code).toContain("toasterId: toasterId ?? channel");
    expect(code).not.toContain("@/");
  }
});

test("React Dropzone examples share one dependency and only load local files", async () => {
  const ids = entries.filter((item) => item.source === "dropzone").map((item) => item.id);
  expect(ids).toHaveLength(3);
  const examples = await projectFiles(ids, "light");
  expect(Object.keys(JSON.parse(examples["package.json"]).dependencies)).toEqual([
    "react",
    "react-dom",
    "react-dropzone",
  ]);
  for (const id of ids) {
    const code = examples["src/examples/" + id + ".tsx"];
    expect(code).toContain("useDropzone(");
    expect(code).not.toMatch(/\b(fetch|XMLHttpRequest|localStorage|sessionStorage)\b/);
  }
});

test("NumberFlow timer and currency examples only require React and NumberFlow", async () => {
  for (const id of ["numberflow-timer", "numberflow-currency"]) {
    const { install, snippets } = await projectSource(id);
    expect(install).toBe("npm install @number-flow/react@0.6.2");
    expect(snippets["src/examples/" + id + ".tsx"]).toContain("respectMotionPreference");
  }
});

test("Streamdown projects ship exactly the runtime packages and style sources needed", async () => {
  const examples = entries.filter((item) => item.source === "streamdown");
  expect(examples).toHaveLength(5);
  for (const item of examples) {
    const plugin = item.id.slice("streamdown-".length);
    const files = await projectFiles([item.id], "dark");
    const names = Object.keys(JSON.parse(files["package.json"]).dependencies);
    expect(names.filter((n) => n.startsWith("@streamdown/"))).toEqual(
      plugin === "markdown" ? [] : ["@streamdown/" + plugin],
    );
    expect(names.includes("katex")).toBe(plugin === "math");
    for (const name of names.filter((n) => n.includes("streamdown")))
      expect(files["src/styles.css"]).toContain("/node_modules/" + name + "/dist/*.js");
    expect(files["README.md"]).toContain("Apache-2.0");
    const { styles } = await projectSource(item.id);
    expect(styles).toMatch(/^@source /);
    expect(files["src/styles.css"].endsWith(styles)).toBe(true);
  }
});

test("panel examples include keyboard separators and a pinned React dependency", async () => {
  const ids = entries.filter((item) => item.source === "panels").map((item) => item.id);
  expect(ids).toHaveLength(3);
  const files = await projectFiles(ids, "light");
  expect(JSON.parse(files["package.json"]).dependencies["react-resizable-panels"]).toBe("4.12.3");
  for (const id of ids)
    expect(files["src/examples/" + id + ".tsx"]).toMatch(/<Separator\s+aria-label=/);
});

test("split workspaces include the chosen panes, size and complete lazy-loaded selection", async () => {
  const ids = entries.filter((item) => item.source === "radix").map((item) => item.id);
  const split = { first: 4, second: 1, percent: 37, stacked: true };
  const files = await projectFiles(ids, "dark", { split });
  expect(files["src/main.tsx"]).toContain('"percent": 37');
  expect(files["src/main.tsx"]).toContain('"first": 4');
  expect(files["src/main.tsx"]).toContain("lazy(() =>");
  expect(files["src/SplitView.tsx"]).toContain("Resize examples");
  expect(JSON.parse(files["package.json"]).dependencies["react-resizable-panels"]).toBe("4.12.3");
  expect(ids.every((id) => !!files["src/examples/" + id + ".tsx"])).toBe(true);
  const grid = await projectFiles(ids, "dark");
  expect(JSON.parse(grid["package.json"]).dependencies["react-resizable-panels"]).toBeUndefined();
  expect(grid["src/SplitView.tsx"]).toBeUndefined();
  for (const patch of [
    { first: 1 },
    { first: 87 },
    { percent: 19 },
    { second: 0.5 },
    { percent: 81 },
  ])
    await expect(projectFiles(ids, "light", { split: { ...split, ...patch } })).rejects.toThrow(
      /workspace/,
    );
});

test("calendar projects include the DayPicker styles and one shared library", async () => {
  const ids = entries.filter((item) => item.source === "daypicker").map((item) => item.id);
  expect(ids).toHaveLength(4);
  const files = await projectFiles(ids, "dark");
  expect(JSON.parse(files["package.json"]).dependencies["@daypicker/react"]).toBe("10.0.1");
  for (const id of ids)
    expect(files["src/examples/" + id + ".tsx"]).toContain("@daypicker/react/style.css");
});

test("a comparison ZIP contains both examples, the requested theme and only required libraries", async () => {
  const blob = await projectArchive(["radix-switch", "baseui-switch", "radix-switch"], "dark");
  const archive = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  expect(Object.keys(archive).filter((k) => k.startsWith("src/examples/"))).toHaveLength(2);
  const deps = JSON.parse(strFromU8(archive["package.json"])).dependencies;
  expect(Object.keys(deps).sort()).toEqual(["@base-ui/react", "radix-ui", "react", "react-dom"]);
  expect(strFromU8(archive["index.html"])).toContain('class="dark"');
  expect(strFromU8(archive["src/main.tsx"])).not.toContain("lazy(");
  expect(strFromU8(archive["README.md"])).toContain("npm run dev");
  expect(strFromU8(archive["src/examples/radix-switch.tsx"])).toContain(
    "https://www.radix-ui.com/",
  );
});

test("custom chart archives embed plotted data safely and invalid requests never return partial projects", async () => {
  const spec = {
    title: "<script>alert(1)</script>",
    accent: "#612cdf",
    primary: "Views",
    data: [{ label: "Quarterly", value: 324 }],
  };
  const files = await projectFiles(["recharts-line-chart"], "light", spec);
  const code = files["src/examples/recharts-line-chart.tsx"];
  expect(code).toContain("Quarterly");
  expect(code).not.toContain("</script>");
  expect(JSON.parse(files["package.json"]).dependencies["react-is"]).toBe(
    JSON.parse(files["package.json"]).dependencies.react,
  );
  for (const ids of [[], ["../bad"], ["radix-switch", "shadcn-button"]])
    await expect(projectFiles(ids, "light")).rejects.toThrow();
  await expect(projectFiles(["radix-switch"], "dark", spec)).rejects.toThrow();
});
