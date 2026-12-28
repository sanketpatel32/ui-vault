import { missingPackages, packageLabels, type PackageCheck } from "@/lib/package-check";
import { useState } from "react";
import { Download, Package } from "lucide-react";
import type { EntrySummary } from "@/data";
import { useManager } from "@/lib/store";
import { sourceById } from "@/lib/registry";
import { downloadText } from "@/lib/download";
import {
  componentImports,
  examplePackages,
  projectManifest,
  projectPackages,
  installLine,
} from "@/lib/project-packages";
import { ProjectDownload } from "./project-download";
import { Modal } from "./modal";
import { CodeBlock } from "./code-block";
import { CopyButton } from "./copy-button";

export function ProjectPackages({
  check,
  items,
  split = false,
}: {
  items: EntrySummary[];
  split?: boolean;
  check?: PackageCheck;
}) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  const packages = projectPackages(items, split);
  const count = Object.keys(packages).length;
  const missing = check && Object.keys(missingPackages(packages, check)).length;
  return (
    <>
      <button
        type="button"
        className="vault-control"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Package size={15} /> Packages ({count}){missing ? " · " + missing + " missing" : ""}
      </button>
      {open && (
        <PackageList
          check={check}
          items={items}
          split={split}
          packages={packages}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function PackageList({
  check,
  items,
  split,
  packages,
  onClose,
}: {
  items: EntrySummary[];
  check?: PackageCheck;
  split: boolean;
  packages: Record<string, string>;
  onClose: () => void;
}) {
  const manager = useManager();
  const manifest = projectManifest(items, split);
  const install = installLine(check ? missingPackages(packages, check) : packages);
  const review = check && Object.keys(packages).some((name) => check.get(name) === "review");
  const setup = {
    react: manifest.dependencies.react,
    "react-dom": manifest.dependencies["react-dom"],
    ...manifest.devDependencies,
  };
  return (
    <Modal title="Project packages" className="w-[min(94vw,39rem)] max-sm:p-4" onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="font-semibold">
            {check
              ? install
                ? "Add missing packages"
                : "All example packages declared"
              : "Add to an existing app"}
          </h3>
          <p className="text-[.8125rem] leading-relaxed text-muted-fg">
            {check ? (
              "Your existing packages are left out. React and Tailwind setup is separate."
            ) : (
              <>
                For React 19 with Tailwind CSS 4. This command installs the versions used by your{" "}
                {split ? "split workspace" : "selection"}. Check existing versions before
                installing.
              </>
            )}
          </p>
          {install && <CodeBlock code={install} />}
          {review && (
            <p className="text-xs text-warning-text">
              Review the marked versions before using these examples.
            </p>
          )}
        </div>
        {!split && (
          <section className="space-y-2 rounded-xl border border-border p-3">
            <h3 className="font-medium">Use the components in your app</h3>
            <p className="text-xs leading-relaxed text-muted-fg">
              Copy the <code>ui-vault</code> folder into <code>src</code>. The ZIP includes TSX
              files and setup instructions. Your app keeps its own configuration.
            </p>
            <div className="flex flex-wrap gap-2">
              <ProjectDownload ids={items.map((item) => item.id)} sourcesOnly={{ manager }} />
              <CopyButton label="Copy imports" text={componentImports(items)} showLabel />
            </div>
          </section>
        )}
        <div className="rounded-xl border border-border bg-bg">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <h3 className="font-medium">
              Used by {items.length} {items.length === 1 ? "example" : "examples"}
            </h3>
            <CopyButton label="Copy JSON" text={JSON.stringify(packages, null, 2)} showLabel />
          </div>
          {Object.entries(packages).map(([name, version]) => {
            const uses = items.filter((item) => Object.hasOwn(examplePackages(item), name));
            const layout = split && name === "react-resizable-panels";
            return (
              <details key={name} className="border-t border-border">
                <summary className="cursor-pointer px-3 py-3 text-xs">
                  <code className="text-[.8125rem] font-medium [overflow-wrap:anywhere]">
                    {name}
                    <span className="text-muted-fg">@{version}</span>
                  </code>
                  <span className="ml-2 inline-block text-muted-fg">
                    {uses.length > 0 &&
                      uses.length + (uses.length === 1 ? " example" : " examples")}
                    {layout && (uses.length ? " + split view" : "Split view")}
                  </span>
                  {check && (
                    <span
                      className={
                        check.get(name) === "match"
                          ? "ml-2 inline-block text-accent-text"
                          : "ml-2 inline-block text-warning-text"
                      }
                    >
                      {packageLabels[check.get(name)!]}
                    </span>
                  )}
                </summary>
                <ul className="max-h-44 space-y-1.5 overflow-y-auto overscroll-contain pb-3 pl-7 pr-3 text-xs text-muted-fg">
                  {layout && <li>Resizable divider in the workspace</li>}
                  {uses.map((item) => (
                    <li key={item.id}>
                      {item.name} · {sourceById.get(item.source)!.name}
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
        <details className="rounded-xl border border-border px-3">
          <summary className="cursor-pointer py-3 text-[.8125rem] font-medium">
            React and build tools in the ZIP
          </summary>
          <ul className="space-y-1.5 pb-3 font-mono text-xs">
            {Object.entries(setup).map(([name, version]) => (
              <li className="flex justify-between gap-2" key={name}>
                <span className="[overflow-wrap:anywhere]">{name}</span>
                <span className="text-muted-fg">{version}</span>
              </li>
            ))}
          </ul>
        </details>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 basis-44 text-xs leading-relaxed text-muted-fg">
            The full package.json includes the starter’s scripts and build tools. Keep your app’s
            own file when merging.
          </p>
          <button
            type="button"
            className="vault-control"
            onClick={() =>
              downloadText(
                JSON.stringify(manifest, null, 2) + "\n",
                "package.json",
                "application/json",
              )
            }
          >
            <Download size={15} /> Download package.json
          </button>
        </div>
      </div>
    </Modal>
  );
}
