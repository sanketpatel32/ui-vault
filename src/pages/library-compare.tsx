import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, EyeOff } from "lucide-react";
import { sources } from "@/data";
import { liveMatches } from "@/lib/alternatives";
import { BlindTest } from "@/components/blind-test";
import { blindTests, useStore } from "@/lib/store";
import { libraryPair } from "@/lib/blind-test";
import { sourceById } from "@/lib/registry";
import { Comparison } from "@/components/compare-saved";
import { WorkspaceButton } from "@/components/project-button";
import { CopyButton } from "@/components/copy-button";
import { SourceBadge } from "@/components/source-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";

const matches = liveMatches();
const choices = sources
  .filter((s) => matches.has(s.id))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function LibraryCompare() {
  const [params, setParams] = useSearchParams();
  const [blind, setBlind] = useState(false);
  const left = choices.find((s) => s.id === params.get("left")) ?? sourceById.get("baseui")!;
  const others = matches.get(left.id)!;
  const partners = choices
    .filter((s) => others.has(s.id))
    .sort((a, b) => others.get(b.id)!.length - others.get(a.id)!.length);
  const right =
    partners.find((s) => s.id === params.get("right")) ??
    (left.id === "baseui" ? sourceById.get("radix")! : partners[0]);
  const pairs = others.get(right.id)!;
  const index = Math.max(
    0,
    pairs.findIndex(([item]) => item.id === params.get("item")),
  );
  const pair = pairs[index];
  const tests = useStore(blindTests);
  const session = tests.find((t) => t.key === libraryPair(pair));
  const answered =
    session?.rounds.filter(
      (r) =>
        r.pick !== undefined &&
        pairs.some(([a, b]) => (a.id === r.a && b.id === r.b) || (a.id === r.b && b.id === r.a)),
    ).length ?? 0;
  function change(a: string, b: string, item: string) {
    setParams({ left: a, right: b, item }, { replace: true, state: { keepScroll: true } });
  }
  function go(i: number) {
    change(left.id, right.id, pairs[i][0].id);
  }
  const url = new URL(window.location.href);
  url.search = new URLSearchParams({ left: left.id, right: right.id, item: pair[0].id }).toString();
  return (
    <div className="space-y-5">
      <Link
        to="/libraries"
        className="inline-flex items-center gap-1 text-sm text-muted-fg hover:text-fg"
      >
        <ArrowLeft size={15} /> Libraries
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Compare libraries</h1>
          <p className="mt-1.5 text-sm text-muted-fg" role="status">
            {pairs.length} shared {pairs.length === 1 ? "component" : "components"} with live
            previews in both libraries
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {tests.some((t) => t !== session) && (
            <Select
              className="min-w-0 max-w-full"
              aria-label="Open a saved blind test"
              value=""
              onChange={(e) => {
                const [first, second] = e.target.value.split(":");
                if (matches.get(first)?.has(second)) {
                  change(first, second, "");
                  setBlind(true);
                }
              }}
            >
              <option value="" disabled>
                Saved tests
              </option>
              {tests
                .filter((t) => t !== session)
                .map((t) => {
                  const [a, b] = t.key.split(":");
                  return (
                    <option key={t.key} value={t.key}>
                      {sourceById.get(a)?.name} / {sourceById.get(b)?.name}
                    </option>
                  );
                })}
            </Select>
          )}
          <WorkspaceButton items={pair} />
          <CopyButton text={url.href} label="Copy link" showLabel key={url.href} />
          <Button onClick={() => setBlind(true)} aria-haspopup="dialog">
            <EyeOff />
            {answered === pairs.length
              ? "View picks"
              : answered
                ? "Resume test (" + answered + "/" + pairs.length + ")"
                : "Blind test"}
          </Button>
        </div>
      </div>
      <div className="grid items-end gap-3 rounded-xl border border-border bg-panel p-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid min-w-0 gap-1.5 text-xs font-medium text-muted-fg">
          First library
          <Select
            className="min-w-0 bg-bg text-fg"
            value={left.id}
            onChange={(e) => change(e.target.value, right.id, "")}
          >
            {choices.map((source) => (
              <option key={source.id} value={source.id}>
                {source.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid min-w-0 gap-1.5 text-xs font-medium text-muted-fg">
          Second library
          <Select
            className="min-w-0 bg-bg text-fg"
            value={right.id}
            onChange={(e) => change(left.id, e.target.value, pair[0].id)}
          >
            {partners.map((source) => (
              <option key={source.id} value={source.id}>
                {source.name} ({others.get(source.id)!.length})
              </option>
            ))}
          </Select>
        </label>
        <div className="flex min-w-0 items-end gap-1 sm:col-span-2 lg:col-span-1">
          <label className="grid min-w-0 flex-1 gap-1.5 text-xs font-medium text-muted-fg">
            Component · {index + 1} of {pairs.length}
            <Select
              className="min-w-0 bg-bg text-fg"
              value={index}
              onChange={(e) => go(Number(e.target.value))}
            >
              {pairs.map(([item], i) => (
                <option key={item.id} value={i}>
                  {item.name}
                </option>
              ))}
            </Select>
          </label>
          <button
            type="button"
            aria-label="Previous shared component"
            className="vault-icon disabled:opacity-30"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            aria-label="Next shared component"
            className="vault-icon disabled:opacity-30"
            disabled={index === pairs.length - 1}
            onClick={() => go(index + 1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        {pair.map((item) => (
          <section key={item.id} className="min-w-0 space-y-3">
            <Link className="inline-flex" to={"/source/" + item.source}>
              <SourceBadge source={item.source} className="text-sm font-semibold text-fg" />
            </Link>
            <Comparison item={item} />
          </section>
        ))}
      </div>
      {blind && (
        <BlindTest
          key={libraryPair(pair)}
          pairs={[...pairs.slice(index), ...pairs.slice(0, index)]}
          onClose={() => setBlind(false)}
        />
      )}
    </div>
  );
}
