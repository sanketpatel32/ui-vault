import { CopyButton } from "@/components/copy-button";
import { highlightShell, type ShellTokenKind } from "@/lib/highlight-shell";
import { formatInstall } from "@/lib/install";
import { useManager } from "@/lib/store";
import { ManagerSelect } from "./manager-select";
import { cn } from "@/lib/utils";

const tokenClass: Record<ShellTokenKind, string | undefined> = {
  command: "text-sky-300",
  keyword: "text-violet-300",
  package: "text-amber-200",
  version: "text-amber-200/60",
  url: "text-emerald-300",
  flag: "text-zinc-400",
  text: undefined,
  space: undefined,
};

export function CodeBlock({ code: input, className }: { code: string; className?: string }) {
  const code = formatInstall(input, useManager());
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-[#101115]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-1.5 py-1">
        <ManagerSelect className="text-zinc-300" />
        <CopyButton
          key={code}
          text={code}
          className="text-zinc-300 hover:bg-white/10 hover:text-white"
        />
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] p-3.5 font-mono text-[13px] leading-relaxed text-zinc-200">
        <code>
          {highlightShell(code).map((token, i) =>
            tokenClass[token.kind] ? (
              <span key={i} className={tokenClass[token.kind]}>
                {token.text}
              </span>
            ) : (
              token.text
            ),
          )}
        </code>
      </pre>
    </div>
  );
}
