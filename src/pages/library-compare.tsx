import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, EyeOff, RotateCcw } from "lucide-react";
import { sources, type EntrySummary } from "@/data";
import { liveMatches, type Match } from "@/lib/alternatives";
import { sourceById } from "@/lib/registry";
import { useTheme } from "@/lib/theme";
import { Comparison } from "@/components/compare-saved";
import { CopyButton } from "@/components/copy-button";
import { DemoFrame } from "@/components/demo-frame";
import { ExportButton } from "@/components/export-button";
import { Modal } from "@/components/modal";
import { SourceBadge } from "@/components/source-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { EditCollection } from "./collections";

const matches = liveMatches();
const choices = sources
  .filter((s) => matches.has(s.id))
  .sort((a, b) => a.name.localeCompare(b.name));

function BlindTest({ pairs, onClose }: { pairs: Match[]; onClose: () => void }) {
  const theme = useTheme();
  const [rounds] = useState(() => pairs.map(([a, b]) => (Math.random() < 0.5 ? [a, b] : [b, a])));
  const [votes, setVotes] = useState<(EntrySummary | null)[]>([]);
  const [reveal, setReveal] = useState(false);
  const picked = votes.filter((item): item is EntrySummary => !!item);
  const current = rounds[votes.length];
  const done = reveal || !current;
  function back() {
    setReveal(false);
    setVotes(votes.slice(0, -1));
  }
  return (
    <Modal
      title={done ? "Your picks" : "Blind test"}
      onClose={onClose}
      className={done ? "w-[min(92vw,34rem)]" : "w-[min(96vw,70rem)] max-sm:p-3"}
    >
      {done ? (
        <div className="space-y-4">
          <p role="status" className="text-muted-fg">
            {picked.length} chosen · {votes.length - picked.length} skipped ·{" "}
            {rounds.length - votes.length} remaining
          </p>
          {picked.length ? (
            <>
              <ol className="max-h-[45dvh] divide-y divide-border overflow-y-auto overscroll-contain">
                {picked.map((item) => (
                  <li key={item.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                    <strong className="font-medium">{item.name}</strong>
                    <SourceBadge source={item.source} className="text-sm" />
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2">
                <EditCollection
                  initialIds={picked.map((item) => item.id)}
                  initialName="Component picks"
                />
                <ExportButton items={picked} />
                <CopyButton entries={picked} label="Copy install commands" showLabel />
              </div>
              <p className="text-xs text-muted-fg">
                Save or export your picks before closing this test.
              </p>
            </>
          ) : (
            <p>You skipped every round. Go back to pick an example.</p>
          )}
          <button
            type="button"
            className="vault-control"
            onClick={current ? () => setReveal(false) : back}
          >
            <ArrowLeft size={15} />
            {current ? "Continue test" : "Revisit last round"}
          </button>
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-1">
            <h3 className="text-lg font-semibold tracking-tight" aria-live="polite">
              {pairs[votes.length][0].name}
            </h3>
            <span className="text-xs text-muted-fg tabular-nums">
              Round {votes.length + 1} of {rounds.length}
            </span>
          </div>
          <p className="mb-4 text-sm text-muted-fg">
            Try both versions and pick your favorite. The sides shuffle each round.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {current.map((item, i) => (
              <section className="grid min-w-0 gap-2" key={i}>
                <DemoFrame
                  name={"Option " + (i ? "B" : "A")}
                  key={item.id}
                  previewKey={item.previewKey!}
                  theme={theme}
                  className="h-[clamp(10rem,24dvh,18rem)] w-full rounded-xl border border-border md:h-[clamp(16rem,47dvh,28rem)]"
                />
                <Button
                  type="button"
                  size="md"
                  variant="outline"
                  onClick={() => setVotes([...votes, item])}
                >
                  Pick {i ? "B" : "A"}
                </Button>
              </section>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className="vault-control" onClick={back} disabled={!votes.length}>
              <RotateCcw size={14} /> Undo
            </button>
            <button
              type="button"
              className="vault-control"
              onClick={() => setVotes([...votes, null])}
            >
              Skip
            </button>
            <Button
              className="ml-auto"
              type="button"
              disabled={!votes.length}
              onClick={() => setReveal(true)}
            >
              Reveal picks
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}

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
          <CopyButton text={url.href} label="Copy link" showLabel key={url.href} />
          <Button onClick={() => setBlind(true)} aria-haspopup="dialog">
            <EyeOff />
            Blind test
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
          pairs={[...pairs.slice(index), ...pairs.slice(0, index)]}
          onClose={() => setBlind(false)}
        />
      )}
    </div>
  );
}
