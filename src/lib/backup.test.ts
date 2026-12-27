import { expect, test } from "vite-plus/test";
import { createBackup, mergeBackup, readBackup } from "./backup";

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
