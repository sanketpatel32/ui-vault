import { useSyncExternalStore } from "react";
import { paletteKey, readPalette } from "./palette";
import { gradientKey, readGradient } from "./gradient";
import { managers, type PackageManager } from "./install";
import { viewportQuery, viewportSettings } from "./viewport";
import { parseBlindTests, type BlindSession } from "./blind-test";
import { entryById } from "@/lib/registry";

// One immutable snapshot per key. Preserve in-memory changes if storage is unavailable.
function localList<T>(key: string, parse: (input: unknown[]) => T[]) {
  const listeners = new Set<() => void>();
  let temporary = false;
  function persist(next: T[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      temporary = false;
    } catch {
      temporary = true;
    }
  }
  function load(): T[] {
    try {
      const raw = localStorage.getItem(key);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      const valid = parse(parsed);
      if (valid.length !== parsed.length) persist(valid);
      return valid;
    } catch {
      return [];
    }
  }
  let value = load();
  function notify() {
    listeners.forEach((l) => l());
  }
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key !== key && e.key !== null) return;
      temporary = false;
      value = load();
      notify();
    });
  }
  return {
    subscribe(this: void, listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => value,
    isTemporary: () => temporary,
    replace(next: T[]) {
      value = next;
      persist(next);
      notify();
    },
  };
}

export function createLocalStore(
  key: string,
  { cap, isValid }: { cap?: number; isValid?: (id: string) => boolean } = {},
) {
  const store = localList(key, (parsed) =>
    parsed.filter((x): x is string => typeof x === "string" && (!isValid || isValid(x))),
  );
  return {
    ...store,
    has(id: string) {
      return store.getSnapshot().includes(id);
    },
    toggle(id: string) {
      const value = store.getSnapshot();
      store.replace(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
    },
    push(id: string) {
      const value = store.getSnapshot();
      if (value[0] === id) return;
      store.replace([id, ...value.filter((x) => x !== id)].slice(0, cap ?? 50));
    },
  };
}

export type LocalStore = ReturnType<typeof createLocalStore>;

export function useStore<T>(store: ReturnType<typeof localList<T>>) {
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}

export const installPreference = localList<PackageManager>("ui-vault:installer", (values) =>
  values
    .filter((value): value is PackageManager => managers.some((manager) => manager === value))
    .slice(0, 1),
);
export function useManager(): PackageManager {
  return useStore(installPreference)[0] ?? "original";
}

const isKnownEntry = (id: string) => entryById.has(id);
export const favorites = createLocalStore("ui-vault:favorites", { isValid: isKnownEntry });
export const recents = createLocalStore("ui-vault:recents", { cap: 12, isValid: isKnownEntry });

// Persist the picks independently of whether a tab is currently in selection mode.
export const draftSelection = localList("ui-vault:selection", (values) => [
  ...new Set(values.filter((id): id is string => typeof id === "string" && isKnownEntry(id))),
]);

export function parseProjectDraft(values: unknown[]) {
  return [
    ...new Set(
      values.filter(
        (id): id is string =>
          typeof id === "string" && entryById.get(id)?.tags.includes("project-zip") === true,
      ),
    ),
  ];
}

export const blindTests = localList("ui-vault:blind-tests", parseBlindTests);
export function saveBlindTest({ key, rounds }: BlindSession) {
  const rest = blindTests.getSnapshot().filter((test) => test.key !== key);
  blindTests.replace(
    rounds.some((row) => row.pick !== undefined) ? [{ key, rounds }, ...rest] : rest,
  );
}

export const projectDraft = localList("ui-vault:project-draft", parseProjectDraft);

export function setDraftExample(id: string, selected: boolean) {
  const ids = projectDraft.getSnapshot();
  if (selected === ids.includes(id) || !entryById.get(id)?.tags.includes("project-zip")) return;
  projectDraft.replace(selected ? [...ids, id] : ids.filter((item) => item !== id));
}

export function selectItems(ids: string[], checked: boolean) {
  const next = new Set(draftSelection.getSnapshot());
  for (const id of ids) {
    if (checked && isKnownEntry(id)) next.add(id);
    else next.delete(id);
  }
  draftSelection.replace([...next]);
}

export interface Collection {
  id: string;
  name: string;
  notes: string;
  itemNotes?: Record<string, string>;
  ids: string[];
}

export const itemNoteLimit = 1000;
function memberNotes(ids: string[], input?: Record<string, string>) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return undefined;
  const notes: Record<string, string> = {};
  for (const id of ids) {
    const text = input[id];
    if (typeof text === "string" && text.trim()) notes[id] = text.trim().slice(0, itemNoteLimit);
  }
  return Object.keys(notes).length ? notes : undefined;
}
export function saveItemNote(projectId: string, entryId: string, previous: string, text: string) {
  const all = collections.getSnapshot();
  const project = all.find((row) => row.id === projectId);
  if (!project?.ids.includes(entryId))
    throw Error("This component is no longer in this collection.");
  if ((project.itemNotes?.[entryId] ?? "") !== previous)
    throw Error("This note was edited in another window. Copy your changes and reopen the note.");
  if (text.length > itemNoteLimit) throw Error("The note is too long.");
  const itemNotes = memberNotes(project.ids, { ...project.itemNotes, [entryId]: text });
  collections.replace(all.map((row) => (row === project ? { ...row, itemNotes } : row)));
}

export function parseCollections(data: unknown[]): Collection[] {
  const seen = new Set<string>();
  const result: Collection[] = [];
  for (const row of data) {
    if (!row || typeof row !== "object") continue;
    const { id, name, notes, ids, itemNotes } = row as Partial<Collection>;
    if (
      typeof id !== "string" ||
      !/^[a-z0-9-]+$/i.test(id) ||
      seen.has(id) ||
      typeof name !== "string" ||
      !name.trim() ||
      !Array.isArray(ids)
    )
      continue;
    seen.add(id);
    const members = [...new Set(ids.filter(isKnownEntry))];
    result.push({
      id,
      name: name.trim(),
      notes: typeof notes === "string" ? notes : "",
      ids: members,
      itemNotes: memberNotes(members, itemNotes),
    });
  }
  return result;
}

export const collections = localList("ui-vault:collections", parseCollections);

export function saveCollection(name: string, notes: string, ids: string[], id?: string) {
  const list = collections.getSnapshot();
  const title = name.trim();
  if (!title) throw Error("Enter a collection name.");
  if (title.length > 80) throw Error("Use 80 characters or fewer.");
  if (list.some((c) => c.id !== id && c.name.toLowerCase() === title.toLowerCase()))
    throw Error("A collection with this name already exists.");
  const current = list.find((c) => c.id === id);
  if (id && !current) throw Error("This collection no longer exists.");
  const next = {
    id: id ?? crypto.randomUUID(),
    name: title,
    notes: notes.trim(),
    itemNotes: current?.itemNotes,
    ids: current?.ids ?? [...new Set(ids.filter(isKnownEntry))],
  };
  collections.replace(current ? list.map((c) => (c.id === id ? next : c)) : [next, ...list]);
  return next;
}

export function assignComponent(entryId: string, targets: Set<string>) {
  if (!isKnownEntry(entryId)) return;
  const list = collections.getSnapshot();
  collections.replace(
    list.map((c) => {
      const add = targets.has(c.id);
      if (c.ids.includes(entryId) === add) return c;
      const ids = add ? [entryId, ...c.ids] : c.ids.filter((id) => id !== entryId);
      return { ...c, ids, itemNotes: memberNotes(ids, c.itemNotes) };
    }),
  );
}

export function addToCollection(id: string, ids: string[]) {
  const all = collections.getSnapshot();
  const project = all.find((c) => c.id === id);
  if (!project) throw Error("This collection no longer exists.");
  const next = [...new Set([...project.ids, ...ids.filter(isKnownEntry)])];
  if (next.length !== project.ids.length)
    collections.replace(all.map((c) => (c === project ? { ...project, ids: next } : c)));
}

export function saveCollectionOrder(original: Collection, ids: string[]) {
  const all = collections.getSnapshot();
  const project = all.find((c) => c.id === original.id);
  if (
    !project ||
    project.ids.length !== original.ids.length ||
    project.ids.some((id, i) => original.ids[i] !== id)
  )
    throw Error(
      "The collection changed in another window. Close and reopen Organize to see the latest list.",
    );
  const allowed = new Set(original.ids);
  if (ids.some((id) => !allowed.delete(id)))
    throw Error("This list contains an invalid component.");
  if ([...allowed].some((id) => project.itemNotes?.[id] !== original.itemNotes?.[id]))
    throw Error(
      "A note changed while you were organizing. Reopen to review it before removing this component.",
    );
  collections.replace(
    all.map((c) =>
      c === project
        ? { ...project, ids: [...ids], itemNotes: memberNotes(ids, project.itemNotes) }
        : c,
    ),
  );
}

// Keep only shareable catalog constraints. Ignore page numbers, shortlist IDs and unrelated query data.
export function searchKey(input: URLSearchParams, category?: string, source?: string) {
  const fields = new URLSearchParams();
  for (const key of ["q", "src", "cat", "tag", "lic", "stack", "live", "zip", "sort", "view"]) {
    const value =
      (key === "cat" ? category : key === "src" ? source : undefined) ?? input.get(key)?.trim();
    if (value) fields.set(key, value);
  }
  return fields.toString();
}

export interface NamedQuery {
  name: string;
  query: string;
}
export type SavedSearch = NamedQuery;
export function parseSearches(items: unknown[]) {
  return parseNamedQueries(items, searchKey);
}
// Save only canonical Color Lab settings, never an image URL or file metadata.
export function parsePalettes(items: unknown[]) {
  return parseNamedQueries(items, (params) => {
    const palette = readPalette(params.get("palette"));
    if (!palette) return "";
    const result = new URLSearchParams({
      palette: paletteKey(palette.bg, palette.fg, palette.colors),
    });
    const gradient = readGradient(params.get("gradient"));
    if (gradient) result.set("gradient", gradientKey(gradient));
    return result.toString();
  });
}
export function parseSetups(items: unknown[]) {
  return parseNamedQueries(items, (params) => viewportQuery(viewportSettings(params, "dark")));
}
function parseNamedQueries(items: unknown[], canonical: (params: URLSearchParams) => string) {
  const keys = new Set<string>();
  const results: NamedQuery[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const { query, name } = item as Partial<NamedQuery>;
    if (
      typeof query !== "string" ||
      !query ||
      query.length > 4000 ||
      canonical(new URLSearchParams(query)) !== query ||
      keys.has(query) ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 64
    )
      continue;
    keys.add(query);
    results.push({ name: name.trim(), query });
  }
  return results;
}

export const pinnedSearches = localList("ui-vault:searches", parseSearches);
export const savedPalettes = localList("ui-vault:palettes", parsePalettes);
export function savePalette(query: string, name: string) {
  saveNamed(savedPalettes, parsePalettes([{ query, name }])[0]);
}
export const setups = localList("ui-vault:playground-setups", parseSetups);

function saveNamed(store: typeof setups, item: NamedQuery | undefined) {
  if (!item) throw Error("Enter a name of up to 64 characters.");
  const existing = store.getSnapshot();
  const current = existing.find((s) => s.query === item.query);
  if (existing.some((s) => s !== current && s.name.toLowerCase() === item.name.toLowerCase()))
    throw Error("Choose a different name. This name is already in use.");
  store.replace(current ? existing.map((s) => (s === current ? item : s)) : [item, ...existing]);
}
export function pinSearch(query: string, name: string) {
  saveNamed(pinnedSearches, parseSearches([{ query, name }])[0]);
}
export function saveSetup(query: string, name: string) {
  saveNamed(setups, parseSetups([{ query, name }])[0]);
}
