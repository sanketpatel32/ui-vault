import { beforeEach, describe, expect, test } from "vite-plus/test";

class LocalStorageStub {
  private data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, String(value));
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  clear() {
    this.data.clear();
  }
}

const storage = new LocalStorageStub();
Object.defineProperty(globalThis, "localStorage", {
  value: storage,
  configurable: true,
});

const { createLocalStore } = await import("./store");
const {
  draftSelection,
  parseProjectDraft,
  projectDraft,
  setDraftExample,
  selectItems,
  favorites,
  recents,
  collections,
  addToCollection,
  saveCollectionOrder,
  saveItemNote,
  saveCollection,
  assignComponent,
  parseCollections,
} = await import("./store");

beforeEach(() => {
  storage.clear();
});

test("project drafts keep only distinct downloadable components in selection order", () => {
  expect(
    parseProjectDraft([
      null,
      "radix-switch",
      false,
      "shadcn-button",
      "baseui-switch",
      "radix-switch",
      "unknown",
    ]),
  ).toEqual(["radix-switch", "baseui-switch"]);
});

test("draft edits from a preview preserve order, reject unsupported examples and persist", () => {
  projectDraft.replace(["radix-tabs", "baseui-switch"]);
  for (const id of ["radix-tabs", "unknown", "shadcn-button", "skullet-skeleton"])
    setDraftExample(id, true);
  expect(projectDraft.getSnapshot()).toEqual(["radix-tabs", "baseui-switch", "skullet-skeleton"]);
  setDraftExample("baseui-switch", false);
  setDraftExample("baseui-switch", false);
  expect(JSON.parse(storage.getItem("ui-vault:project-draft")!)).toEqual([
    "radix-tabs",
    "skullet-skeleton",
  ]);
  projectDraft.replace([]);
});

describe("createLocalStore", () => {
  test("toggle adds then removes an id", () => {
    const s = createLocalStore("test:toggle");
    s.toggle("a");
    expect(s.getSnapshot()).toEqual(["a"]);
    s.toggle("a");
    expect(s.getSnapshot()).toEqual([]);
  });

  test("toggle persists to localStorage", () => {
    const s = createLocalStore("test:persist");
    s.toggle("x");
    expect(JSON.parse(storage.getItem("test:persist") ?? "[]")).toEqual(["x"]);
  });

  test("push prepends, dedupes, and caps", () => {
    const s = createLocalStore("test:push", { cap: 3 });
    s.push("a");
    s.push("b");
    s.push("a");
    expect(s.getSnapshot()).toEqual(["a", "b"]);
    s.push("c");
    s.push("d");
    expect(s.getSnapshot()).toEqual(["d", "c", "a"]);
  });

  test("isValid prunes unknown ids stored by an older version", () => {
    storage.setItem("test:valid", JSON.stringify(["keep", "drop", 7]));
    const s = createLocalStore("test:valid", { isValid: (id) => id === "keep" });
    expect(s.getSnapshot()).toEqual(["keep"]);
    expect(JSON.parse(storage.getItem("test:valid") ?? "[]")).toEqual(["keep"]);
  });

  test("corrupt JSON falls back to empty", () => {
    storage.setItem("test:corrupt", "{not json");
    const s = createLocalStore("test:corrupt");
    expect(s.getSnapshot()).toEqual([]);
  });

  test("subscribers are notified on change", () => {
    const s = createLocalStore("test:sub");
    let calls = 0;
    const unsub = s.subscribe(() => calls++);
    s.toggle("a");
    expect(calls).toBe(1);
    unsub();
    s.toggle("b");
    expect(calls).toBe(1);
  });
});

describe("registry-backed stores", () => {
  test("favorites/recents expose has()", () => {
    expect(favorites.has("definitely-not-an-entry")).toBe(false);
    expect(recents.has("definitely-not-an-entry")).toBe(false);
  });
});

test("page selection keeps earlier picks in order and only removes the requested items", () => {
  const key = "ui-vault:selection";
  selectItems(["shadcn-calendar", "shadcn-button"], true);
  selectItems(["shadcn-input", "shadcn-button", "missing"], true);
  expect(draftSelection.getSnapshot()).toEqual([
    "shadcn-calendar",
    "shadcn-button",
    "shadcn-input",
  ]);
  selectItems(["shadcn-input", "shadcn-button"], false);
  expect(JSON.parse(storage.getItem(key)!)).toEqual(["shadcn-calendar"]);
  draftSelection.replace([]);
  expect(JSON.parse(storage.getItem(key)!)).toEqual([]);
});

describe("project collections", () => {
  beforeEach(() => collections.replace([]));
  test("assigns and removes independently and preserves membership on edit", () => {
    const first = saveCollection(" Site ", "", []);
    const second = saveCollection("Other", "", []);
    assignComponent("shadcn-button", new Set([first.id, second.id]));
    assignComponent("shadcn-calendar", new Set([first.id]));
    expect(collections.getSnapshot().every((c) => c.ids.includes("shadcn-button"))).toBe(true);
    assignComponent("shadcn-button", new Set([second.id]));
    saveCollection("Project A", "Plan", [], first.id);
    const saved = JSON.parse(storage.getItem("ui-vault:collections") ?? "[]");
    expect(parseCollections(saved)).toEqual([
      { ...second, ids: ["shadcn-button"] },
      { ...first, name: "Project A", notes: "Plan", ids: ["shadcn-calendar"] },
    ]);
    expect(favorites.has("shadcn-button")).toBe(false);
  });
  test("rejects duplicate and blank names and prunes invalid ids on load", () => {
    const c = saveCollection("One", "", []);
    expect(() => saveCollection("  ONE ", "", [])).toThrow(/already exists/);
    expect(() => saveCollection("   ", "", [])).toThrow();
    expect(
      parseCollections([
        null,
        {},
        { ...c, ids: ["shadcn-button", "shadcn-button", "missing", 12] },
        c,
      ]),
    ).toEqual([{ ...c, ids: ["shadcn-button"] }]);
  });
});

test("bulk adds preserve existing project order, notes and unique membership", () => {
  collections.replace([]);
  const c = saveCollection("Reports", "Scope", ["shadcn-input"]);
  const ids = ["shadcn-button", "shadcn-input", "retired", "shadcn-calendar", "shadcn-calendar"];
  addToCollection(c.id, ids);
  addToCollection(c.id, ids);
  expect(collections.getSnapshot()).toEqual([
    { ...c, ids: ["shadcn-input", "shadcn-button", "shadcn-calendar"] },
  ]);
  expect(() => saveCollectionOrder(c, [])).toThrow(/changed/);
  expect(() => addToCollection("gone", ids)).toThrow(/no longer/);
});
test("saving project order preserves edits to notes and rejects duplicates or stale lists", () => {
  collections.replace([]);
  const c = saveCollection("Portfolio", "Draft", [
    "shadcn-calendar",
    "shadcn-input",
    "shadcn-button",
  ]);
  saveCollection(c.name, "Edited", [], c.id);
  expect(() => saveCollectionOrder(c, ["shadcn-button", "shadcn-button"])).toThrow();
  expect(() => saveCollectionOrder(c, ["unknown"])).toThrow();
  saveCollectionOrder(c, ["shadcn-button", "shadcn-calendar"]);
  expect(collections.getSnapshot()[0]).toEqual({
    ...c,
    notes: "Edited",
    ids: ["shadcn-button", "shadcn-calendar"],
  });
  expect(() => saveCollectionOrder(c, c.ids)).toThrow(/changed/);
});

test("pinned searches capture reusable filters without arbitrary page data", async () => {
  const { searchKey, parseSearches, pinSearch, pinnedSearches } = await import("./store");
  expect(searchKey(new URLSearchParams("zip=1&tag=filter&page=2"))).toBe("tag=filter&zip=1");
  const query = searchKey(
    new URLSearchParams("page=4&tag=shine&view=list&q=button&pick=x&other=y&cat=wrong"),
    "buttons",
    "shadcn",
  );
  expect(query).toBe("q=button&src=shadcn&cat=buttons&tag=shine&view=list");
  expect(
    parseSearches([
      { name: "link", query: "https://example.org/" },
      { name: "unsafe", query: "pick=x" },
      { name: " ", query },
    ]),
  ).toEqual([]);
  pinSearch(query, "Buttons");
  pinSearch(query, " Motion buttons ");
  expect(pinnedSearches.getSnapshot()).toEqual([{ name: "Motion buttons", query }]);
  expect(() => pinSearch("live=1", "MOTION BUTTONS")).toThrow(/different name/);
});

test("component notes belong to one project and survive renaming, ordering and reload", () => {
  collections.replace([]);
  const id = "shadcn-button";
  const a = saveCollection("One", "", [id, "shadcn-input"]);
  const b = saveCollection("Two", "", [id]);
  saveItemNote(a.id, id, "", " First project ");
  saveItemNote(b.id, id, "", "Second project");
  saveCollection("Updated", "Summary", [], a.id);
  saveCollectionOrder(a, ["shadcn-input", id]);
  const rows = parseCollections(JSON.parse(storage.getItem("ui-vault:collections")!));
  expect(rows.find((c) => c.id === a.id)?.itemNotes?.[id]).toBe("First project");
  expect(rows.find((c) => c.id === b.id)?.itemNotes?.[id]).toBe("Second project");
  expect(() => saveItemNote(b.id, id, "", "stale text")).toThrow(/another window/);
  expect(() => saveCollectionOrder(b, [])).toThrow(/note changed/);
  assignComponent(id, new Set([b.id]));
  expect(collections.getSnapshot().find((c) => c.id === a.id)?.itemNotes).toBeUndefined();
  expect(() => saveItemNote(a.id, id, "", "gone")).toThrow(/no longer/);
  saveItemNote(b.id, id, "Second project", "");
  expect(collections.getSnapshot().find((c) => c.id === b.id)?.itemNotes).toBeUndefined();
});

test("saved playground setups are named, canonical and do not accept arbitrary URL fields", async () => {
  const { setups, saveSetup, parseSetups } = await import("./store");
  const query = "w=390&h=844&theme=light&dir=rtl&text=200";
  saveSetup(query, "Phone");
  saveSetup(query, " Large phone ");
  expect(setups.getSnapshot()).toEqual([{ name: "Large phone", query }]);
  expect(() => saveSetup("w=450&h=640&theme=light", "large PHONE")).toThrow(/different name/);
  expect(
    parseSetups([
      { name: "External", query: "https://test.example" },
      { name: "Private", query: query + "&q=secret" },
      { name: "Unbounded", query: "w=99999&h=250&theme=dark" },
    ]),
  ).toEqual([]);
});
