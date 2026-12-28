import type { EntrySummary } from "@/data";
import { projectExamples } from "./project";
import { examplePackages, projectManifest, projectPackages } from "./project-packages";

const manifest = projectManifest(projectExamples);
export const appSetup = {
  react: manifest.dependencies.react,
  "react-dom": manifest.dependencies["react-dom"],
  tailwindcss: manifest.devDependencies.tailwindcss,
};
const expected = { ...appSetup, ...projectPackages(projectExamples) };
export const packageLabels = {
  match: "Version match",
  review: "Check version",
  missing: "Missing",
};
export type CheckStatus = "match" | "review" | "missing";
export type PackageCheck = Map<string, CheckStatus>;

export const manifestLimit = 1024 * 1024;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Only compare known, published names. Never persist scripts, private packages, paths or versions.
export async function checkPackages(text: string): Promise<PackageCheck> {
  if (text.length > manifestLimit || new Blob([text]).size > manifestLimit)
    throw Error("Choose a package.json under 1 MB.");
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    throw Error("Couldn’t read the JSON. Check for missing quotes or trailing commas.");
  }
  if (!record(json) || Object.hasOwn(json, "lockfileVersion"))
    throw Error("Choose your app’s package.json file.");
  const lists = [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ] as const;
  const declarations = new Map<string, string>();
  let found = false;
  for (const list of lists) {
    if (!Object.hasOwn(json, list)) continue;
    found = true;
    const deps = json[list];
    if (!record(deps))
      throw Error("Expected a list of package names and versions in " + list + ".");
    for (const name of Object.keys(expected)) {
      if (!Object.hasOwn(deps, name) || declarations.has(name)) continue;
      const spec = deps[name];
      // Optional or peer declarations alone cannot confirm the package is present.
      declarations.set(
        name,
        (list === "dependencies" || list === "devDependencies") && typeof spec === "string"
          ? spec.trim()
          : "",
      );
    }
  }
  if (!found)
    throw Error(
      "No dependency lists found. Paste the full package.json including dependencies or devDependencies.",
    );

  const { default: Range } = await import("semver/classes/range").catch(() => {
    throw Error("Couldn’t load the version checker. Reconnect and try again.");
  });
  const checked: PackageCheck = new Map();
  for (const [name, version] of Object.entries(expected)) {
    const range = declarations.get(name);
    let status: CheckStatus = range === undefined ? "missing" : "review";
    if (range && range.length <= 256) {
      try {
        if (new Range(range).test(version)) status = "match";
      } catch {
        // A local file, workspace, git URL or dist-tag needs manual review.
      }
    }
    checked.set(name, status);
  }
  return checked;
}

export function missingPackages(packages: Record<string, string>, check: PackageCheck) {
  return Object.fromEntries(
    Object.entries(packages).filter(([name]) => check.get(name) === "missing"),
  );
}

export function exampleStatus(item: EntrySummary, check: PackageCheck): CheckStatus {
  const states = Object.keys(examplePackages(item)).map((name) => check.get(name));
  if (states.includes("missing")) return "missing";
  return states.every((status) => status === "match") ? "match" : "review";
}
