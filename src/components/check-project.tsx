import { useRef, useState } from "react";
import { FileJson, X } from "lucide-react";
import {
  appSetup,
  packageLabels,
  checkPackages,
  manifestLimit,
  type PackageCheck,
} from "@/lib/package-check";
import { Modal } from "./modal";
import { Button } from "./ui/button";
import { Select } from "./ui/input";

export function CheckProject({
  active,
  onCheck,
}: {
  active: boolean;
  onCheck: (result: PackageCheck) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <>
      <button
        ref={trigger}
        className="vault-control"
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <FileJson size={16} />
        {active ? "Change package.json" : "Check package.json"}
      </button>
      {open && <CheckDialog onClose={close} onCheck={onCheck} />}
    </>
  );
}

function CheckDialog({
  onClose,
  onCheck,
}: {
  onClose: () => void;
  onCheck: (result: PackageCheck) => void;
}) {
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState(false);
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const paste = useRef<HTMLTextAreaElement>(null);

  async function compare(file?: File) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      if (file && file.size > manifestLimit) throw Error("Choose a package.json under 1 MB.");
      const text = file
        ? await file.text().catch(() => {
            throw Error("Couldn’t open this file. Choose it again or paste its contents.");
          })
        : paste.current!.value;
      const result = await checkPackages(text);
      if (!form.current) return;
      onCheck(result);
      form.current.closest("dialog")?.close();
    } catch (reason) {
      setFileError(!!file);
      setError(reason instanceof Error ? reason.message : "Choose a valid package.json.");
      (file ? input : paste).current?.focus();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Check package.json" onClose={onClose} className="w-[min(94vw,35rem)] max-sm:p-4">
      <form
        ref={form}
        aria-label="Compare package versions"
        onSubmit={(e) => {
          e.preventDefault();
          void compare();
        }}
        className="space-y-4"
      >
        <p id="manifest-help" className="text-sm leading-relaxed text-muted-fg">
          Find examples that use the packages in your app. Your file stays in this tab. Only the
          match results are kept until you leave Project builder.
        </p>
        <div>
          <label htmlFor="manifest-file" className="mb-2 block text-sm font-medium">
            Choose a package.json file up to 1 MB
          </label>
          <input
            type="file"
            id="manifest-file"
            ref={input}
            accept=".json,application/json"
            aria-invalid={!!error && fileError}
            aria-describedby={error && fileError ? "manifest-error" : "manifest-help"}
            className="block w-full cursor-pointer rounded-lg border border-border bg-bg p-2 text-xs text-muted-fg file:mr-3 file:min-h-9 file:cursor-pointer file:rounded-md file:bg-muted file:px-3 file:font-medium file:text-fg"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void compare(file);
            }}
          />
        </div>
        <div>
          <label htmlFor="manifest-text" className="mb-2 block text-sm font-medium">
            Or paste your package.json
          </label>
          <textarea
            id="manifest-text"
            ref={paste}
            rows={5}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={'{\n  "dependencies": {\n    "radix-ui": "^1.6.0"\n  }\n}'}
            required
            className="block w-full resize-y rounded-lg border border-border bg-bg p-3 font-mono text-base sm:text-sm"
            onChange={() => setError("")}
            aria-invalid={!!error && !fileError}
            aria-describedby={error && !fileError ? "manifest-error" : "manifest-help"}
          />
        </div>
        {error && (
          <p className="text-sm text-warning-text" role="alert" id="manifest-error">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.current?.closest("dialog")?.close()}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Checking…" : "Check pasted JSON"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function PackageFilter({
  check,
  matches,
  total,
  filter,
  onFilter,
  onClear,
}: {
  check: PackageCheck;
  matches: number;
  total: number;
  filter: string;
  onFilter: (filter: string) => void;
  onClear: () => void;
}) {
  const setup = Object.entries(appSetup);
  const review = setup.some(([name]) => check.get(name) !== "match");
  return (
    <section
      aria-label="Package check"
      className="space-y-2 rounded-xl border border-border bg-panel p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm font-medium" role="status">
          {matches} of {total} examples match your library versions
        </p>
        <Select
          aria-label="Filter by package match"
          value={filter}
          onChange={(e) => onFilter(e.target.value)}
          className="h-10 min-w-0 max-w-full text-base sm:text-sm"
        >
          <option value="">All matches and gaps</option>
          <option value="match">Version match</option>
          <option value="review">Check version</option>
          <option value="missing">Missing packages</option>
        </Select>
        <button
          type="button"
          className="vault-icon"
          title="Clear package check"
          aria-label="Clear package check"
          onClick={onClear}
        >
          <X size={16} />
        </button>
      </div>
      <details className="text-xs leading-relaxed">
        <summary
          className={
            "cursor-pointer font-medium " + (review ? "text-warning-text" : "text-muted-fg")
          }
        >
          {review ? "Check React or Tailwind setup" : "React and Tailwind versions match"}
        </summary>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {setup.map(([name, version]) => (
            <span key={name}>
              <code>
                {name}@{version}
              </code>{" "}
              · {packageLabels[check.get(name)!]}
            </span>
          ))}
        </div>
        <p className="mt-2 text-muted-fg">
          Examples are matched separately from the app setup above. A match means your declared
          version range includes the version in the ZIP. The check can’t verify installed packages.
          Review other versions, peer dependencies and local paths manually.
        </p>
      </details>
    </section>
  );
}
