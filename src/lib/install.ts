import type { UIEntry } from "@/data";

export const managers = ["original", "npm", "pnpm", "yarn", "bun"] as const;
export type PackageManager = (typeof managers)[number];
const commands = {
  npm: { run: "npx", add: "npm install" },
  pnpm: { run: "pnpm dlx", add: "pnpm add" },
  yarn: { run: "yarn dlx", add: "yarn add" },
  bun: { run: "bunx", add: "bun add" },
};

// Translate only the known one-line registry forms. Keep URLs, package scopes and versions intact.
export function formatInstall(input: string, manager: PackageManager = "original") {
  if (manager === "original" || /[\r\n;&|]/.test(input)) return input;
  const { run, add } = commands[manager];
  return input
    .replace(/^(?:npx|pnpm dlx) (?=\S)/, run + " ")
    .replace(/^npm (?:install|i) (?=\S)/, add + " ");
}

export function commandList(items: UIEntry[], manager: PackageManager = "original") {
  return [
    ...new Set(
      items.map((item) => {
        if (!item.install) throw Error("Install command unavailable");
        return formatInstall(item.install, manager);
      }),
    ),
  ];
}
