import { useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { controlName, type Match } from "@/lib/alternatives";
import {
  libraryPair,
  recordPick,
  resumeRounds,
  shuffledRounds,
  testResults,
} from "@/lib/blind-test";
import { entryById } from "@/lib/registry";
import { blindTests, saveBlindTest, useStore } from "@/lib/store";
import { useTheme } from "@/lib/theme";
import { EditCollection } from "@/pages/collections";
import { CopyButton } from "./copy-button";
import { DemoFrame } from "./demo-frame";
import { ExportButton } from "./export-button";
import { Modal } from "./modal";
import { ProjectLink } from "./project-button";
import { SourceBadge } from "./source-badge";
import { Button } from "./ui/button";

export function BlindTest({ pairs, onClose }: { pairs: Match[]; onClose: () => void }) {
  const theme = useTheme();
  const key = libraryPair(pairs[0]);
  const saved = useStore(blindTests).find((test) => test.key === key);
  const [order, setOrder] = useState(() =>
    resumeRounds(shuffledRounds(pairs), saved).map(({ a, b }) => ({ a, b })),
  );
  const rounds = resumeRounds(order, saved);
  const { picks, answered, remaining, skipped, next } = testResults(rounds);
  const [reveal, setReveal] = useState(false);
  const [review, setReview] = useState<number>();
  const [restart, setRestart] = useState(false);
  const index = review ?? next;
  const current = rounds[index];
  const done = (reveal && answered > 0 && review === undefined) || !current;
  const keep = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (restart && keep.current) {
      keep.current.focus();
      return;
    }
    if (heading.current) {
      heading.current.closest("dialog")?.scrollTo({ top: 0 });
      heading.current.focus({ preventScroll: true });
    }
  }, [index, done, restart]);

  function vote(id: string | null) {
    saveBlindTest({ key, rounds: recordPick(rounds, index, id) });
    setReview(undefined);
  }
  const previous = rounds.findLastIndex((row) => row.pick !== undefined);

  return (
    <Modal
      title={done ? "Your picks" : "Blind test"}
      onClose={onClose}
      className={done ? "w-[min(94vw,37rem)]" : "w-[min(96vw,70rem)] max-sm:p-3"}
    >
      {done ? (
        <div className="space-y-4">
          <h3
            ref={heading}
            tabIndex={-1}
            className="text-sm font-normal text-muted-fg outline-none"
            aria-live="polite"
          >
            {picks.length} chosen · {skipped} skipped · {remaining} remaining
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {pairs[0].map((item) => {
              const wins = picks.filter((entry) => entry.source === item.source).length;
              return (
                <div
                  key={item.source}
                  className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-bg p-3"
                >
                  <SourceBadge
                    source={item.source}
                    className="max-w-full text-[.8125rem] [&>span:last-child]:whitespace-normal [&>span:last-child]:[overflow-wrap:anywhere]"
                  />
                  <p className="mt-auto text-lg font-semibold tabular-nums">
                    {wins}{" "}
                    <span className="text-xs font-normal text-muted-fg">
                      {wins === 1 ? "pick" : "picks"}
                    </span>
                  </p>
                  <div aria-hidden="true" className="h-1 rounded bg-muted">
                    <div
                      className="h-full rounded bg-accent-solid"
                      style={{ width: (wins / Math.max(1, picks.length)) * 100 + "%" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <ol className="max-h-[33dvh] divide-y divide-border overflow-y-auto overscroll-contain border-y border-border">
            {rounds.map((row, i) => {
              if (row.pick === undefined) return null;
              const name = controlName(entryById.get(row.a)!.name);
              const winner = row.pick ? entryById.get(row.pick) : null;
              return (
                <li key={row.a} className="flex items-center gap-2 py-2">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{name}</span>
                    {winner ? (
                      <SourceBadge source={winner.source} className="text-xs" />
                    ) : (
                      <span className="text-xs text-muted-fg">Skipped</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="vault-control"
                    aria-label={"Revisit " + name}
                    onClick={() => {
                      setReview(i);
                      setReveal(true);
                      setRestart(false);
                    }}
                  >
                    Revisit
                  </button>
                </li>
              );
            })}
          </ol>
          {!!picks.length && (
            <div className="flex flex-wrap gap-2">
              <EditCollection
                initialIds={picks.map((item) => item.id)}
                initialName="Component picks"
              />
              <ProjectLink items={picks} />
              <ExportButton items={picks} />
              <CopyButton entries={picks} label="Copy install commands" showLabel />
            </div>
          )}
          {restart ? (
            <div className="rounded-xl border border-border bg-bg p-3">
              <p>Clear this test and reshuffle the choices? Saved collections stay intact.</p>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <Button ref={keep} variant="outline" onClick={() => setRestart(false)}>
                  Keep results
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    saveBlindTest({ key, rounds: [] });
                    setRestart(false);
                    setReveal(false);
                    setOrder(shuffledRounds(pairs));
                  }}
                >
                  Clear and restart
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap justify-between gap-2">
              <button type="button" className="vault-control" onClick={() => setRestart(true)}>
                <RotateCcw size={14} />
                Start over
              </button>
              {!!remaining && <Button onClick={() => setReveal(false)}>Continue test</Button>}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
            <h3
              ref={heading}
              tabIndex={-1}
              className="text-lg font-semibold tracking-tight outline-none"
              aria-live="polite"
            >
              {controlName(entryById.get(current.a)!.name)}
            </h3>
            <span className="text-xs tabular-nums text-muted-fg">
              {review === undefined ? "Round" : "Revisiting"} {index + 1} of {rounds.length}
            </span>
          </div>
          <p className="mb-3 text-sm text-muted-fg">
            {review === undefined
              ? "Try both versions. The sides shuffle each round."
              : "Pick again or go back to keep your choice."}
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {[current.a, current.b].map((id, i) => (
              <section key={i} className="grid min-w-0 gap-2">
                <DemoFrame
                  key={id}
                  name={"Option " + (i ? "B" : "A")}
                  previewKey={entryById.get(id)!.previewKey!}
                  theme={theme}
                  className="h-[clamp(10rem,22dvh,18rem)] w-full rounded-xl border border-border md:h-[clamp(16rem,47dvh,28rem)]"
                />
                <Button type="button" size="md" variant="outline" onClick={() => vote(id)}>
                  Pick {i ? "B" : "A"}
                </Button>
              </section>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {review === undefined ? (
              <button
                type="button"
                className="vault-control"
                disabled={previous < 0}
                onClick={() =>
                  saveBlindTest({ key, rounds: recordPick(rounds, previous, undefined) })
                }
              >
                <RotateCcw size={14} />
                Undo
              </button>
            ) : (
              <button type="button" className="vault-control" onClick={() => setReview(undefined)}>
                <ArrowLeft size={14} />
                Back to picks
              </button>
            )}
            <button type="button" className="vault-control" onClick={() => vote(null)}>
              Skip
            </button>
            {review === undefined && (
              <Button
                className="ml-auto"
                type="button"
                disabled={!answered}
                onClick={() => setReveal(true)}
              >
                Reveal picks
              </Button>
            )}
          </div>
        </>
      )}
      <p className="mt-3 text-xs text-muted-fg" role="status">
        {blindTests.isTemporary()
          ? "Storage unavailable. Progress lasts until reload."
          : "Progress saves in this browser. Shared links omit your choices."}
      </p>
    </Modal>
  );
}
