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
    unavailable: 1,
    searches: [],
    setups: [],
  });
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
