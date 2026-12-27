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

// Group after formatting. Two registry commands can become identical for a given manager.
export function commandGroups(items: UIEntry[], manager: PackageManager = "original") {
  const groups = new Map<string, UIEntry[]>();
  for (const item of items) {
    if (!item.install) throw Error("Install command unavailable");
    const command = formatInstall(item.install, manager);
    const group = groups.get(command);
    if (group) group.push(item);
    else groups.set(command, [item]);
  }
  return groups;
}

export function commandList(items: UIEntry[], manager?: PackageManager) {
  return [...commandGroups(items, manager).keys()];
}
