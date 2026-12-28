import { expect, test } from "vite-plus/test";
import { backupFilename, createBackup, mergeBackup, readBackup } from "./backup";

const original = { id: "a", name: "Project", notes: "Keep my notes", ids: ["shadcn-input"] };

test("restores only local library fields, prunes retired IDs and preserves order", () => {
  const data = readBackup(
    createBackup(
      ["shadcn-button", "gone", "shadcn-button"],
      [{ ...original, ids: ["gone", "shadcn-calendar", "shadcn-input"] }],
    ),
  );
  expect(data).toEqual({
    saved: ["shadcn-button"],
    collections: [{ ...original, ids: ["shadcn-calendar", "shadcn-input"] }],
    progress: { draft: [], shortlist: [], tests: [] },
    unavailable: 1,
    searches: [],
    setups: [],
    palettes: [],
  });
});

test("palettes and gradients merge safely and never import unexpected fields in their links", () => {
  const mine = { name: "Sea", query: "palette=112233.ffffff" };
  const other = {
    name: "sea",
    query: "palette=123456.abcdef.112233&gradient=radial.115.45.ffffff.123456.654321",
  };
  const make = (rows: (typeof mine)[]) => readBackup(createBackup([], [], [], [], undefined, rows));
  const data = make([other]);
  const merged = mergeBackup(data, [], [], [], [], undefined, [mine]);
  expect(merged.palettes).toEqual([{ ...other, name: "sea (2)" }]);
  expect(mergeBackup(data, [], [], [], [], undefined, [mine, ...merged.palettes]).palettes).toEqual(
    [],
  );
  for (const extra of [
    "&image=blob:local",
    "&gradient=broken",
    "&cover=private",
    "&palette=333333.444444",
  ]) {
    expect(() => make([{ ...mine, query: mine.query + extra }])).toThrow();
  }
  expect(() => make([mine, other])).toThrow();
  expect(() => make([mine, { ...mine, name: "duplicate" }])).toThrow();
});

test("previewing a conflicting backup preserves local edits and importing twice is safe", () => {
  const backup = readBackup(
    createBackup(["shadcn-input", "shadcn-button"], [{ ...original, notes: "Other device" }]),
  );
  const plan = mergeBackup(backup, ["shadcn-input"], [original]);
  expect(plan.bookmarks).toEqual(["shadcn-button"]);
  expect(plan.additions[0].name).toBe("Project (2)");
  expect(plan.additions[0].id).not.toBe(original.id);
  expect(original.notes).toBe("Keep my notes");
  expect(mergeBackup(backup, backup.saved, [...plan.additions, original]).additions).toHaveLength(
    0,
  );
});

test("rejects unknown formats, invalid records, duplicate IDs and bad JSON", () => {
  for (const text of [
    "bad",
    "{}",
    createBackup([], [original, original]),
    createBackup([], [original, { ...original, id: "b", name: " project " }]),
    createBackup([], [{ ...original, id: "../escape" }]),
    createBackup([], [{ ...original, notes: "x".repeat(2001) }]),
    '{"format":"ui-vault","version":1,"saved":[null],"collections":[]}',
  ]) {
    expect(() => readBackup(text)).toThrow();
  }
});

test("pinned searches restore from new backups, skip duplicates and preserve existing names", () => {
  const search = { name: "Buttons", query: "q=button" };
  const other = { name: "Buttons", query: "q=submit" };
  const file = readBackup(createBackup([], [], [search]));
  const merged = mergeBackup(file, [], [], [other]);
  expect(merged.searches).toEqual([{ ...search, name: "Buttons (2)" }]);
  expect(mergeBackup(file, [], [], [...merged.searches, other]).searches).toEqual([]);
  expect(() => readBackup(createBackup([], [], [{ name: "link", query: "pick=x" }]))).toThrow();
});

test("note-only conflicts survive a backup round trip without overwriting the current project", () => {
  const note = { "shadcn-input": "Private" };
  const file = readBackup(createBackup([], [{ ...original, itemNotes: note }]));
  const merged = mergeBackup(file, [], [original]);
  expect(merged.additions[0]).toMatchObject({ name: "Project (2)", itemNotes: note });
  expect(mergeBackup(file, [], [original, ...merged.additions]).additions).toHaveLength(0);
  expect(() =>
    readBackup(createBackup([], [{ ...original, itemNotes: { other: "Missing" } }])),
  ).toThrow(/note/);
  expect(() =>
    readBackup(
      createBackup([], [{ ...original, itemNotes: { "shadcn-input": "x".repeat(1001) } }]),
    ),
  ).toThrow(/note/);
});

test("backups round-trip playground setups without replacing local names or importing twice", () => {
  const mine = { name: "Phone", query: "w=360&h=640&theme=dark" };
  const other = {
    name: "Phone",
    query: "w=390&h=844&theme=light&accent=%2357fffe&ink=%23092757&dir=rtl&text=150",
  };
  const file = readBackup(createBackup([], [], [], [other]));
  const merged = mergeBackup(file, [], [], [], [mine]);
  expect(merged.setups).toEqual([{ ...other, name: "Phone (2)" }]);
  expect(mergeBackup(file, [], [], [], [mine, ...merged.setups]).setups).toEqual([]);
  expect(() =>
    readBackup(createBackup([], [], [], [{ name: "Invalid", query: other.query + "&link=bad" }])),
  ).toThrow(/setup/);
});

test("backups use the local calendar date near midnight", () => {
  expect(backupFilename(new Date(2026, 0, 2, 0, 5))).toBe("ui-vault-2026-01-02.json");
  expect(backupFilename(new Date(2026, 11, 28, 23, 59))).toBe("ui-vault-2026-12-28.json");
});

test("draft, selection and blind rounds round-trip while retaining local order and choices", () => {
  const first = { a: "baseui-tabs", b: "radix-tabs", pick: "baseui-tabs" };
  const other = { a: "radix-switch", b: "baseui-switch", pick: "radix-switch" };
  const skip = { a: "baseui-accordion", b: "radix-accordion", pick: null };
  const testKey = "baseui:radix";
  const backup = readBackup(
    createBackup([], [], [], [], {
      draft: ["radix-switch", "radix-tabs", "retired"],
      shortlist: ["baseui-tabs", "retired"],
      tests: [{ key: testKey, rounds: [first, other, skip] }],
    }),
  );
  expect(backup.unavailable).toBe(1);
  const current = {
    draft: ["baseui-tabs", "radix-tabs"],
    shortlist: ["shadcn-input"],
    tests: [
      {
        key: testKey,
        rounds: [
          { a: first.b, b: first.a, pick: first.b },
          { a: other.b, b: other.a },
        ],
      },
    ],
  };
  const plan = mergeBackup(backup, [], [], [], [], current);
  expect(plan.draft).toEqual(["radix-switch"]);
  expect(plan.shortlist).toEqual(["baseui-tabs"]);
  expect(plan.comparisons).toMatchObject({ conflicts: 1, restored: 2 });
  expect(plan.comparisons.tests[0].rounds).toEqual([
    { a: first.b, b: first.a, pick: first.b },
    { a: other.b, b: other.a, pick: other.pick },
    skip,
  ]);
  expect(current.tests[0].rounds[1].pick).toBeUndefined();
  const again = mergeBackup(backup, [], [], [], [], {
    draft: [...current.draft, ...plan.draft],
    shortlist: [...current.shortlist, ...plan.shortlist],
    tests: plan.comparisons.tests,
  });
  expect(again.draft).toEqual([]);
  expect(again.shortlist).toEqual([]);
  expect(again.comparisons.restored).toBe(0);
  expect(again.comparisons.tests).toEqual(plan.comparisons.tests);
});
test("new progress fields reject malformed entries and forged answers before any merge", () => {
  const raw = JSON.parse(createBackup([], []));
  for (const progress of [
    null,
    { draft: [], shortlist: [5], tests: [] },
    { draft: [], shortlist: [], tests: [{}] },
    {
      draft: [],
      shortlist: [],
      tests: [
        {
          key: "baseui:radix",
          rounds: [{ a: "baseui-tabs", b: "radix-tabs", pick: "shadcn-input" }],
        },
      ],
    },
  ])
    expect(() => readBackup(JSON.stringify({ ...raw, progress }))).toThrow();
});
