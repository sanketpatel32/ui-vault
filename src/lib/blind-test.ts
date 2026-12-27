import { nameKey, type Match } from "./alternatives";
import { entryById } from "./registry";

// Save which component was on each side, not just the letter that won.
export type Round = { a: string; b: string; pick?: string | null };
export type BlindSession = { key: string; rounds: Round[] };

function key(a: string, b: string) {
  return a < b ? a + ":" + b : b + ":" + a;
}

export function libraryPair([a, b]: Match) {
  return key(a.source, b.source);
}

export function parseBlindTests(values: unknown[]): BlindSession[] {
  const sessions: BlindSession[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (
      !value ||
      typeof value !== "object" ||
      !("key" in value) ||
      typeof value.key !== "string" ||
      seen.has(value.key) ||
      !("rounds" in value) ||
      !Array.isArray(value.rounds)
    )
      continue;
    const rounds: Round[] = [];
    const ids = new Set<string>();
    for (const row of value.rounds as Partial<Round>[]) {
      if (!row || typeof row.a !== "string" || typeof row.b !== "string") continue;
      const { a, b, pick } = row;
      const left = entryById.get(a),
        right = entryById.get(b);
      const id = key(a, b);
      if (
        !left?.previewKey ||
        !right?.previewKey ||
        left.source === right.source ||
        left.category !== right.category ||
        nameKey(left.name) !== nameKey(right.name) ||
        libraryPair([left, right]) !== value.key ||
        ids.has(id)
      )
        continue;
      ids.add(id);
      rounds.push({ a, b, pick: pick === null || pick === a || pick === b ? pick : undefined });
    }
    if (rounds.some((r) => r.pick !== undefined)) {
      seen.add(value.key);
      sessions.push({ key: value.key, rounds });
    }
  }
  return sessions;
}

export function mergeBlindTests(local: BlindSession[], incoming: BlindSession[]) {
  const merged = new Map(local.map((test) => [test.key, test]));
  let restored = 0,
    conflicts = 0;
  for (const test of incoming) {
    const existing = merged.get(test.key);
    const rounds = new Map(existing?.rounds.map((row) => [key(row.a, row.b), row]));
    for (const row of test.rounds) {
      const id = key(row.a, row.b);
      const current = rounds.get(id);
      if (row.pick !== undefined && current?.pick !== undefined) {
        if (row.pick !== current.pick) conflicts++;
      } else if (row.pick !== undefined) {
        rounds.set(id, { ...(current ?? row), pick: row.pick });
        restored++;
      } else if (!current) rounds.set(id, row);
    }
    merged.set(test.key, { key: test.key, rounds: [...rounds.values()] });
  }
  return { tests: [...merged.values()], restored, conflicts };
}

export function shuffledRounds(pairs: Match[]): Round[] {
  return pairs.map(([a, b]) => (Math.random() < 0.5 ? { a: a.id, b: b.id } : { a: b.id, b: a.id }));
}

// Retain original order, ignore retired comparisons and append newly available ones.
export function resumeRounds(available: Round[], saved?: BlindSession) {
  const pending = new Map(available.map((row) => [key(row.a, row.b), row]));
  const restored = saved?.rounds.filter((row) => pending.delete(key(row.a, row.b))) ?? [];
  return [...restored, ...pending.values()];
}

export function recordPick(rounds: Round[], index: number, pick: Round["pick"]) {
  const row = rounds[index];
  if (!row || (pick != null && pick !== row.a && pick !== row.b)) throw Error("Invalid choice");
  return rounds.map((item, i) => (i === index ? { ...item, pick } : item));
}

export function testResults(rounds: Round[]) {
  const picks = rounds.flatMap((row) => (row.pick ? [entryById.get(row.pick)!] : []));
  const skipped = rounds.filter((row) => row.pick === null).length;
  const answered = picks.length + skipped;
  return {
    picks,
    skipped,
    answered,
    remaining: rounds.length - answered,
    next: rounds.findIndex((row) => row.pick === undefined),
  };
}
