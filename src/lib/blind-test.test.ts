import { expect, test } from "vite-plus/test";
import { liveMatches } from "./alternatives";
import {
  libraryPair,
  parseBlindTests,
  recordPick,
  resumeRounds,
  shuffledRounds,
  testResults,
} from "./blind-test";

const matches = liveMatches();
const pairs = matches.get("baseui")!.get("radix")!;
const key = libraryPair(pairs[0]);
const rounds = shuffledRounds(pairs);

test("reload, reversing sources and changing the starting control preserve the exact hidden options", () => {
  const reviewed = recordPick(recordPick(rounds, 0, rounds[0].b), 1, null);
  const [session] = parseBlindTests(JSON.parse(JSON.stringify([{ key, rounds: reviewed }])));
  const reversed = matches.get("radix")!.get("baseui")!.slice().reverse();
  expect(libraryPair(reversed[0])).toBe(key);
  const loaded = resumeRounds(shuffledRounds(reversed), session);
  expect(loaded).toEqual(reviewed);
  expect(testResults(loaded)).toMatchObject({
    answered: 2,
    skipped: 1,
    remaining: pairs.length - 2,
    next: 2,
  });
  expect(testResults(loaded).picks[0].id).toBe(rounds[0].b);
});

test("revisiting an earlier choice retains later votes and can turn a skip into a choice", () => {
  const before = rounds.map((row) => ({ ...row, pick: row.a }));
  const revised = recordPick(recordPick(before, 0, rounds[0].b), 2, null);
  expect(revised.slice(3)).toEqual(before.slice(3));
  expect(testResults(revised)).toMatchObject({ next: -1, skipped: 1, remaining: 0 });
  expect(testResults(recordPick(revised, 2, rounds[2].b)).picks).toHaveLength(pairs.length);
  expect(testResults(recordPick(revised, 2, undefined)).next).toBe(2);
  expect(() => recordPick(before, 0, rounds[1].a)).toThrow();
  expect(() => recordPick(before, -1, null)).toThrow();
});

test("new rounds join the end, removed comparisons and invalid local data cannot choose a winner", () => {
  const vote = { ...rounds[1], pick: rounds[1].a };
  const [session] = parseBlindTests([
    null,
    42,
    { key, rounds: "bad" },
    { key: "fake", rounds: [vote] },
    {
      key,
      rounds: [
        { a: "missing", b: vote.a, pick: vote.a },
        { a: vote.a, b: vote.a, pick: vote.a },
        vote,
        vote,
        { ...rounds[2], pick: "foreign" },
      ],
    },
  ]);
  expect(session.rounds).toHaveLength(2);
  expect(session.rounds[1].pick).toBeUndefined();
  const restored = resumeRounds([rounds[3], rounds[1]], session);
  expect(restored).toEqual([vote, rounds[3]]);
  expect(parseBlindTests([{ key, rounds }])).toEqual([]);
});
