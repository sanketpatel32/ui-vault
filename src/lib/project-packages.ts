import type { EntrySummary } from "@/data";

const react = "19.2.8";
const packages = {
  amicro: { "framer-motion": "13.1.1" },
  kokonutui: {
    motion: "13.1.1",
    clsx: "2.1.1",
    "tailwind-merge": "3.7.3",
  },
  skullet: { skullet: "0.0.3" },
  streamdown: { streamdown: "2.8.4" },
  numberflow: { "@number-flow/react": "0.6.2" },
  dndkit: {
    "@dnd-kit/core": "6.3.1",
    "@dnd-kit/sortable": "10.0.0",
    "@dnd-kit/utilities": "3.2.2",
  },
  sonner: { sonner: "2.0.8" },
  dropzone: { "react-dropzone": "20.1.1" },
  panels: { "react-resizable-panels": "4.12.3" },
  daypicker: { "@daypicker/react": "10.0.1" },
  embla: { "embla-carousel-react": "8.6.0" },
  baseui: { "@base-ui/react": "1.7.0" },
  tanstack: { "@tanstack/react-table": "8.21.3" },
  headlessui: { "@headlessui/react": "2.2.10" },
  loadingdev: { "loading-dev": "0.6.2" },
  genloaders: { "generative-loaders": "0.1.1" },
  radix: { "radix-ui": "1.6.7" },
  recharts: { recharts: "3.10.1", "react-is": react },
};

const streamPlugins: Record<string, Record<string, string>> = {
  "streamdown-markdown": {},
  "streamdown-code": { "@streamdown/code": "2.0.2" },
  "streamdown-math": { "@streamdown/math": "1.1.0", katex: "0.19.4" },
  "streamdown-cjk": { "@streamdown/cjk": "1.0.8" },
  "streamdown-mermaid": { "@streamdown/mermaid": "2.0.0" },
};

export function examplePackages(item: EntrySummary): Record<string, string> {
  if (!Object.hasOwn(packages, item.source)) throw Error("Missing project dependencies");
  const deps = packages[item.source as keyof typeof packages];
  if (
    item.source === "kokonutui" &&
    ![
      "kokonutui-apple-activity-card",
      "kokonutui-timezone-planner",
      "kokonutui-ai-attachment",
    ].includes(item.id)
  ) {
    return { ...deps, "lucide-react": "1.35.0" };
  }
  if (item.source !== "streamdown") return deps;
  if (!Object.hasOwn(streamPlugins, item.id)) throw Error("Unsupported Streamdown plugin");
  return { ...deps, ...streamPlugins[item.id] };
}

// Both the dependency inspector and the actual ZIP use these exact pins.
export function projectPackages(items: EntrySummary[], split = false) {
  const dependencies: Record<string, string> = {};
  for (const item of items) Object.assign(dependencies, examplePackages(item));
  if (split) Object.assign(dependencies, packages.panels);
  return dependencies;
}

export function componentName(id: string) {
  return id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function componentImports(items: EntrySummary[]) {
  return items
    .map(({ id }) => "import " + componentName(id) + ' from "./ui-vault/' + id + '";')
    .join("\n");
}

export function installLine(dependencies: Record<string, string>) {
  const specs = Object.entries(dependencies)
    .filter(([name]) => name !== "react" && name !== "react-dom")
    .map(([name, version]) => name + "@" + version);
  return specs.length ? "npm install " + specs.join(" ") : "";
}

export function projectManifest(items: EntrySummary[], split = false) {
  const dependencies = { react, "react-dom": react, ...projectPackages(items, split) };
  return {
    name: "ui-vault-starter",
    private: true,
    type: "module",
    engines: { node: "^20.19.0 || >=22.12.0" },
    scripts: { dev: "vite", build: "tsc --noEmit && vite build", preview: "vite preview" },
    dependencies,
    devDependencies: {
      "@tailwindcss/vite": "4.3.3",
      "@types/react": "19.2.18",
      "@types/react-dom": "19.2.5",
      "@vitejs/plugin-react": "6.1.1",
      tailwindcss: "4.3.3",
      typescript: "6.0.3",
      vite: "8.4.6",
    },
  };
}
